import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, TextInput, View } from 'react-native'
import Text from '@components/shared/Text'

import { TextVariantTypes } from '@constants/textVariants'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { useTranslation } from 'react-i18next'

import {
  ColabUserDTO,
  ProjectDTO,
  TOGGLE_FAVOURITE,
  UPDATE_PROJECT,
} from '@/apollo/queries/projects.schema'
import ProjectStateIcon from '@components/ProjectsContent/ProjectStateIcon'
import { useUserStore } from '@store/user'
import ProjectMembers from '@components/ProjectsContent/ProjectMembers'
import { ProjectState } from '@config/model/project'
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import Toast from 'react-native-toast-message'
import ProjectStateModal from '@components/ProjectsContent/ProjectStateModal'
import ProjectColorPickerModal from '@components/CreateProject/ProjectColorPickerModal'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import ProjectFavouriteStar from '@components/ProjectsContent/ProjectFavouriteStar'
import InputWithLabel from '@components/shared/InputWithLabel'

interface ProjectItemProps {
  project: ProjectDTO
}

const ProjectItem = ({ project }: ProjectItemProps) => {
  const userId = useUserStore((state) => state.id)
  const initialRender = useRef(true)
  const isEditable = useMemo(() => {
    return project.company.companyOwner?.id === userId
  }, [project])
  const [loading, setLoading] = useState(false)
  const [updateProjectRequest] = useMutation(UPDATE_PROJECT)
  const [toggleFavourite] = useMutation(TOGGLE_FAVOURITE)
  const [name, setName] = useState(project.name)
  const [color, setColor] = useState(project.color)
  const [address, setAddress] = useState(project.address)
  const [city, setCity] = useState(project.city)
  const [projectState, setProjectState] = useState<ProjectState>(project.state)
  const [clients, setClients] = useState<ColabUserDTO[]>(project.clients)
  const [cooperators, setCooperators] = useState<ColabUserDTO[]>(
    project.cooperators,
  )
  const [otherCompanyOwners, setOtherCompanyOwners] = useState<ColabUserDTO[]>(
    project.otherCompanyOwners,
  )

  useEffect(() => {
    setClients(project.clients)
    setCooperators(project.cooperators)
    setOtherCompanyOwners(project.otherCompanyOwners)
  }, [project.cooperators, project.clients, project.otherCompanyOwners])

  const [showStateModal, setShowStateModal] = useState(false)
  const [showColorModal, setColorModal] = useState(false)
  const [editMode, setEditMode] = useState<boolean>(false)
  const updateProject = useCallback(() => {
    setLoading(true)
    updateProjectRequest({
      variables: {
        id: project.id,
        name,
        color,
        address,
        city,
        state: projectState,
        clients: clients.map((item) => item.id),
        cooperators: cooperators.map((item) => item.id),
        otherCompanyOwners: otherCompanyOwners.map((item) => item.id),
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
  }, [
    project,
    name,
    color,
    address,
    city,
    projectState,
    clients,
    cooperators,
    otherCompanyOwners,
  ])

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false
    } else {
      updateProject()
    }
  }, [color, projectState, clients, cooperators, otherCompanyOwners])

  const saveProjectDetails = () => {
    updateProject()
    setEditMode(false)
  }
  const { t } = useTranslation()
  return (
    <>
      <View className=" mb-4">
        <View
          className="rounded-[8px] bg-white hborder-0.5 border-neutral mx-7"
        >
          {loading && (
            <View className="absolute w-100% h-full rounded-[8px] bg-a-gray z-40 justify-center items-center">
              <Spinner status={'warning'} size={'giant'} />
            </View>
          )}
          <View className="p-4">
            <Pressable
              className="w-full h-10px rounded-[8px]"
              style={{ backgroundColor: color }}
              onPress={() => setColorModal(true)}
            />
            <View className="w-full mt-4 mb-3 px-2 justify-between flex-row items-center">
              <View className="w-4/5">
              {!editMode && (
                <Text variant={TextVariantTypes.DEFAULT_16}>{name}</Text>
              )}
              {editMode && (
                  <InputWithLabel value={name} handleValueChange={setName} />
              )}
              </View>
              <View className="w-1/5 justify-end items-end">
              <ProjectFavouriteStar
                state={project.favourite}
                onToggleFavourite={() =>
                  toggleFavourite({ variables: { projectId: project.id } })
                }
              />
              </View>
            </View>

            <View className="my-3 w-full border-0.5 border-inactive" />

            <Pressable
              className="mt-2 mb-2 flex-row justify-between items-center"
              onPress={() => isEditable && setShowStateModal(true)}
            >
              <Text variant={TextVariantTypes.INPUT_LABEL_BOLD_12}>
                {t('Projects.item.state')}
              </Text>
              <View className="flex-row justify-between items-center">
                <Text className="mr-1" variant={TextVariantTypes.DEFAULT_16}>
                  {t(`Projects.state.${projectState}`)}
                </Text>
                <ProjectStateIcon state={projectState} />
              </View>
            </Pressable>

            <View className="my-3 w-full border-0.5 border-inactive" />

            <View className="mb-2">
              <Text variant={TextVariantTypes.NEUTRAL_14}>
                {t('Projects.item.company')}
              </Text>
              <Text variant={TextVariantTypes.DEFAULT_16}>
                {project.company.name}
              </Text>
            </View>

            <View className="mb-2">
              <Text variant={TextVariantTypes.NEUTRAL_14}>
                {t('Projects.item.location')}
              </Text>
              {!editMode && (
                <>
                  <Text variant={TextVariantTypes.DEFAULT_16}>{address}</Text>
                  <Text variant={TextVariantTypes.DEFAULT_16}>{city}</Text>
                </>
              )}

              {editMode && (
                <>
                  <InputWithLabel
                    value={address}
                    handleValueChange={setAddress}
                  />
                  <InputWithLabel value={city} handleValueChange={setCity} />
                </>
              )}
            </View>

            <View className="mb-2">
              <Text variant={TextVariantTypes.NEUTRAL_14}>
                {t('Projects.item.taskInProgress')}
              </Text>
              <Text variant={TextVariantTypes.DEFAULT_16}>
                {project.taskInProgress || 0}
              </Text>
            </View>

            <View className="my-3 w-full border-0.5 border-inactive" />

            <ProjectMembers
              isEditable={isEditable}
              clients={clients}
              setClients={setClients}
              cooperators={cooperators}
              setCooperators={setCooperators}
              otherCompanyOwners={otherCompanyOwners}
              setOtherCompanyOwners={setOtherCompanyOwners}
            />
            {isEditable && (
              <>
                {!editMode && (
                  <Pressable
                    className="mt-2 mb-2 px-4 w-full flex-row justify-between items-center rounded-[8px] h-40px border border-lightNeutral bg-white shadow-md"
                    onPress={() => setEditMode(true)}
                  >
                    <Text variant={TextVariantTypes.DEFAULT_14}>
                      {t('Projects.edit')}
                    </Text>
                    <EditSquareIcon className="w-5 h-5 fill-mainAccent" />
                  </Pressable>
                )}

                {editMode && (
                  <Pressable
                    onPress={saveProjectDetails}
                    className="rounded-[8px] h-40px w-full bg-mainAccent justify-center items-center"
                  >
                    <Text variant={TextVariantTypes.WHITE_17}>
                      {t('Projects.save')}
                    </Text>
                  </Pressable>
                )}
              </>
            )}
          </View>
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

export default ProjectItem
