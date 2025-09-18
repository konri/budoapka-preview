import { useMutation, useQuery } from '@apollo/client'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import ProjectColorPickerModal from '@components/CreateProject/ProjectColorPickerModal'
import ProjectFavouriteStar from '@components/ProjectsContent/ProjectFavouriteStar'
import ProjectMembers from '@components/ProjectsContent/ProjectMembers'
import ProjectStateIcon from '@components/ProjectsContent/ProjectStateIcon'
import ProjectStateModal, { ProjectStatusBadge } from "@components/ProjectsContent/ProjectStateModal";
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pressable, View } from "react-native";

import Animated, { LinearTransition } from 'react-native-reanimated'
import { useTranslation } from 'react-i18next'
import Toast from 'react-native-toast-message'
import {
  GET_PROJECT_BY_ID,
  GetMyColabProjectByIdResponse,
  TOGGLE_FAVOURITE,
  UPDATE_PROJECT,
} from '@/apollo/queries/projects.schema'
import { useUserStore } from '@store/user'
import { ProjectState } from '@config/model/project'
import { Spinner } from '@ui-kitten/components'
import { useDebounce } from "@/services/useDebounce";

interface ProjectItemProps {
  projectId: string
}

const ProjectDetailsContent = ({ projectId }: ProjectItemProps) => {
  const userId = useUserStore((state) => state.id)
  const initialRender = useRef(true)
  const {
    data,
    error,
    loading: loadingProject,
    refetch,
  } = useQuery<GetMyColabProjectByIdResponse>(GET_PROJECT_BY_ID, {
    variables: {
      id: projectId,
    },
  })
  const project = useMemo(() => data?.getMyColabProjectById, [data])

  const isEditable = useMemo(() => {
    return project?.company.companyOwner?.id === userId
  }, [project])
  const [loading, setLoading] = useState(false)
  const [updateProjectRequest] = useMutation(UPDATE_PROJECT)
  const [toggleFavourite] = useMutation(TOGGLE_FAVOURITE)
  const [name, setName] = useState('')
  const [color, setColor] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [projectState, setProjectState] = useState<ProjectState>(ProjectState.ACTIVE)

  useEffect(() => {
    if (project) {
      setName(project.name)
      setColor(project.color)
      setAddress(project.address)
      setCity(project.city)
      setProjectState(project.state)
    }
  }, [project])

  const [showStateModal, setShowStateModal] = useState(false)
  const [showColorModal, setColorModal] = useState(false)
  const [editMode, setEditMode] = useState<boolean>(false)
  const updateProject = useCallback(() => {
    if (initialRender.current) {
      initialRender.current = false
      return;
    }
    if (!project) {
      Toast.show({
        type: 'error',
        text1: 'Project not found',
        position: 'bottom',
      })
      return
    }
    setLoading(true)
    updateProjectRequest({
      variables: {
        id: project.id,
        name,
        color,
        address,
        city,
        state: projectState,
        clients: project.clients.map((item) => item.id),
        cooperators: project.cooperators.map((item) => item.id),
        otherCompanyOwners: project.otherCompanyOwners.map((item) => item.id),
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Projects.updateSuccess', { name }),
          position: 'bottom',
        })
      })
      .catch((error) => {
        console.error(JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('Projects.updateError', { name }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }, [project, name, color, address, city, projectState])

  const debouncedGettingProjects = useDebounce(updateProject, 1000)


  useEffect(() => {
    debouncedGettingProjects()
  }, [name, color, address, city, projectState])

  const saveProjectDetails = () => {
    updateProject()
    setEditMode(false)
  }
  const { t } = useTranslation()
  if (!project) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text variant={TextVariantTypes.DEFAULT_16}>{t('Projects.noProjectFound')}</Text>
      </View>
    )
  }
  return (
    <>
      <View className="w-full">
        {loading && (
          <View className="absolute z-40 h-full w-100% items-center justify-center rounded-[8px] bg-a-gray">
            <Spinner status="warning" size="giant" />
          </View>
        )}
        <View className="p-4">
            <Text variant={TextVariantTypes.BOLD_12}>{t('Projects.item.project')}</Text>
          <View className="mb-3 mt-4 w-full flex-row items-center justify-between">
            {!editMode && <Text variant={TextVariantTypes.DEFAULT_16}>{name}</Text>}
            {editMode && (
              <View className="w-4/5">
                <InputWithLabel value={name} handleValueChange={setName} />
              </View>
            )}
            <ProjectFavouriteStar
              state={project.favourite}
              onToggleFavourite={() => toggleFavourite({ variables: { projectId: project.id } })}
            />
          </View>

          <View className="border-0.5 my-3 w-full border-inactive" />

          <Pressable
            className="mb-2 mt-2 flex-row items-center justify-between"
            onPress={() => isEditable && setShowStateModal(true)}>
            <Text variant={TextVariantTypes.BOLD_12}>{t('Projects.item.state')}</Text>
            <View className="flex-row items-center justify-between">
              <ProjectStatusBadge status={projectState} />
            </View>
          </Pressable>

          <View className="border-0.5 my-3 w-full border-inactive" />

          <View className="mb-2">
            <Text variant={TextVariantTypes.BOLD_12}>{t('Projects.item.company')}</Text>
            <Text variant={TextVariantTypes.DEFAULT_16}>{project.company.name}</Text>
          </View>

          <View className="mb-2">
            <Text variant={TextVariantTypes.BOLD_12}>{t('Projects.item.location')}</Text>
            {!editMode && (
              <>
                <Text variant={TextVariantTypes.DEFAULT_16}>{address}</Text>
                <Text variant={TextVariantTypes.DEFAULT_16}>{city}</Text>
              </>
            )}

            {editMode && (
              <>
                <InputWithLabel value={address} handleValueChange={setAddress} />
                <InputWithLabel value={city} handleValueChange={setCity} />
              </>
            )}
          </View>

          <View className="mb-2">
            <Text variant={TextVariantTypes.BOLD_12}>{t('Projects.item.taskInProgress')}</Text>
            <Text variant={TextVariantTypes.DEFAULT_16}>{project.taskInProgress || 0}</Text>
          </View>

          <View className="border-0.5 my-3 w-full border-inactive" />

          {isEditable && (
            <>
              {!editMode && (
                <Pressable
                  className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4"
                  onPress={() => setEditMode(true)}>
                  <Text variant={TextVariantTypes.DEFAULT_14}>{t('Projects.edit')}</Text>
                  <EditSquareIcon width={16} height={16}/>
                </Pressable>
              )}

              {editMode && (
                <Pressable
                  onPress={saveProjectDetails}
                  className="h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
                  <Text variant={TextVariantTypes.WHITE_17}>{t('Projects.save')}</Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      </View>
      <ProjectStateModal
        state={projectState}
        confirm={(state: ProjectState) => {
          setProjectState(state)
          setShowStateModal(false)
        }}
        open={showStateModal}
        close={() => {
          setShowStateModal(false)
        }}
      />
      <ProjectColorPickerModal
        isModalOpen={showColorModal}
        setIsModalOpen={setColorModal}
        currentColor={color}
        setColor={setColor}
      />
    </>
  )
}

export default ProjectDetailsContent
