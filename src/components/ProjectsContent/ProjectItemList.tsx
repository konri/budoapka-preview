import { useMutation } from '@apollo/client'
import GoToIcon from '@assets/icons/goTo.svg'
import ProjectColorPickerModal from '@components/CreateProject/ProjectColorPickerModal'
import MembersProgressBar from '@components/Members/MembersProgressBar'
import ProjectFavouriteStar from '@components/ProjectsContent/ProjectFavouriteStar'
import ProjectMembers from '@components/ProjectsContent/ProjectMembers'
import ProjectStateIcon from '@components/ProjectsContent/ProjectStateIcon'
import ProjectStateModal, {
  ProjectStatusBadge,
} from '@components/ProjectsContent/ProjectStateModal'
import Text from '@components/shared/Text'
import { ProjectState } from '@config/model/project'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Pressable, View } from 'react-native'
import Toast from 'react-native-toast-message'

import {
  ColabUserDTO,
  ProjectDTO,
  TOGGLE_FAVOURITE,
  UPDATE_PROJECT,
} from '@/apollo/queries/projects.schema'
import { formatDate } from '@/services/formatDate'
import { useProgressBetwenDates } from '@/services/useProgressBetwenDates'
import { useTruncateName } from '@/services/useTruncateName'

interface ProjectItemProps {
  project: ProjectDTO
  isDark: boolean
}

const ProjectItemList = ({ project, isDark }: ProjectItemProps) => {
  const router = useRouter()

  const userId = useUserStore((state) => state.id)
  const role = useUserStore((state) => state.role)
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
  const [cooperators, setCooperators] = useState<ColabUserDTO[]>(project.cooperators)
  const [otherCompanyOwners, setOtherCompanyOwners] = useState<ColabUserDTO[]>(
    project.otherCompanyOwners
  )

  useEffect(() => {
    setClients(project.clients)
    setCooperators(project.cooperators)
    setOtherCompanyOwners(project.otherCompanyOwners)
  }, [project.cooperators, project.clients, project.otherCompanyOwners])

  const [showStateModal, setShowStateModal] = useState(false)
  const [showColorModal, setColorModal] = useState(false)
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
  }, [project, name, color, address, city, projectState, clients, cooperators, otherCompanyOwners])

  const goToProject = useCallback(() => {
    router.push({
      pathname: '(withDrawer)/project/[id]',
      params: { id: project.id, tab: 'journal' },
    })
  }, [project])

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false
    } else {
      updateProject()
    }
  }, [color, projectState, clients, cooperators, otherCompanyOwners])

  const truncatedName = useTruncateName(project.name, 16)
  const truncatedCompany = useTruncateName(project.company.name, 22)
  const truncatedLocation = useTruncateName(`${city}, ${address}`, 22)
  const { t } = useTranslation()
  const progressProject = useProgressBetwenDates(project.createdAt, project.deadline)
  const amount = useMemo(() => {
    if (project.unReadNotifications === 0) {
      return undefined
    }
    if (project.unReadNotifications) {
      if (project.unReadNotifications > 0) {
        return project.unReadNotifications
      } else {
        return 99
      }
      return undefined
    }
  }, [project.unReadNotifications])
  return (
    <>
      <View className="flex w-full flex-row items-center">
        <View
          className={`flex min-h-[50px] w-full flex-row border-l border-r border-t border-[#DCDCDC] ${isDark ? 'bg-[#EAEAEA]' : 'bg-white'}`}>
          <View className="flex w-[120px] items-center  justify-center overflow-hidden overflow-hidden border-r border-[#DCDCDC] px-1 xl:w-[15%]">
            <View className="h-[28px] w-full flex-row items-center justify-between px-2 ">
              <View className="flex flex-row items-center">
                <Text
                  variant={TextVariantTypes.BOLD_12}
                  className="mx-1"
                  style={{ fontWeight: 900 }}>
                  {truncatedName}
                </Text>
              </View>
              <ProjectFavouriteStar
                state={project.favourite}
                onToggleFavourite={() => toggleFavourite({ variables: { projectId: project.id } })}
              />
            </View>
          </View>
          <View className="flex w-[120px]  items-center justify-center overflow-hidden overflow-hidden border-r border-[#DCDCDC] xl:w-[15%]">
            <Text variant={TextVariantTypes.DEFAULT_14}>{truncatedLocation}</Text>
          </View>
          <View className="flex w-[120px]  items-center justify-center overflow-hidden overflow-hidden border-r border-[#DCDCDC] xl:w-[20%]">
            <ProjectMembers
              onlyClients
              isEditable={false}
              clients={clients}
              setClients={setClients}
              cooperators={cooperators}
              setCooperators={setCooperators}
              otherCompanyOwners={otherCompanyOwners}
              setOtherCompanyOwners={setOtherCompanyOwners}
            />
          </View>
          <View className="flex w-[100px]  items-center justify-center overflow-hidden overflow-hidden border-r border-[#DCDCDC] xl:w-[12%]">
            {project.company.logo?.filePath && (
              <Image
                source={{ uri: project.company.logo?.filePath }}
                className="mr-2 h-8 w-8 rounded-[8px]"
              />
            )}
            <Text variant={TextVariantTypes.DEFAULT_14}>{truncatedCompany}</Text>
          </View>
          <View className="flex w-[80px]  items-center justify-center overflow-hidden border-r border-[#DCDCDC] xl:w-[9%]">
            <Text variant={TextVariantTypes.DEFAULT_14}>{formatDate(project.createdAt)}</Text>
          </View>
          <View className="flex w-[80px]  items-center justify-center overflow-hidden border-r border-[#DCDCDC] xl:w-[9%]">
            {project.deadline && (
              <Text variant={TextVariantTypes.DEFAULT_14}>{formatDate(project.deadline)}</Text>
            )}
          </View>
          <View className="flex w-[80px]  items-center justify-center overflow-hidden border-r border-[#DCDCDC] xl:w-[10%]">
              <Pressable
                className="flex-row items-center justify-between"
                onPress={() => isEditable && setShowStateModal(true)}>
                <ProjectStatusBadge status={projectState} />
              </Pressable>
          </View>
          <View className="flex w-[40px]  items-center justify-center overflow-hidden overflow-hidden border-r border-[#DCDCDC] xl:w-[5%]">
            <View className=" h-24px w-24px items-center justify-center rounded-[8px] bg-red">
              <Text variant={TextVariantTypes.WHITE_14}>{amount || 0}</Text>
            </View>
          </View>
          <Pressable
            className="flex w-[40px]  items-center justify-center overflow-hidden xl:w-[5%]"
            onPress={goToProject}>
            <GoToIcon width={25} height={25} />
          </Pressable>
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

export default ProjectItemList
