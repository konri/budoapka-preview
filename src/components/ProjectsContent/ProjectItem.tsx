import { useMutation } from '@apollo/client'
import AlertIcon from '@assets/icons/alert.svg'
import SandglassIcon from '@assets/icons/sandglass.svg'
import SmallCheckIcon from '@assets/icons/smallCheckBlackIcon.svg'
import TodoIcon from '@assets/icons/todo.svg'
import PrimaryButton from '@components/Button/Button'
import Button from '@components/Button/Button'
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
import { Pressable, View } from 'react-native'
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
import { useDebounce } from '@/services/useDebounce';

interface ProjectItemProps {
  project: ProjectDTO
  disableFav?: boolean
  customGoToProject?: () => void
}

const ProjectItem = ({
  project,
  disableFav,
  customGoToProject,
}: ProjectItemProps) => {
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
  const [cooperators, setCooperators] = useState<ColabUserDTO[]>(
    project.cooperators,
  )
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
    if (initialRender.current) {
      initialRender.current = false
    } else {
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
    }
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
    initialRender,
  ])

  const goToProject = useCallback(() => {
    if (customGoToProject) {
      customGoToProject()
      return
    }
    router.push({
      pathname: '(withDrawer)/project/[id]',
      params: { id: project.id, tab: 'journal' },
    })
  }, [project, customGoToProject, router])

  const debouncedUpdateProject = useDebounce(updateProject, 1000)

  useEffect(() => {
    debouncedUpdateProject()
  }, [color, projectState, clients, cooperators, otherCompanyOwners])

  const truncatedName = useTruncateName(project.name, 22)
  const truncatedCompany = useTruncateName(project.company.name, 22)
  const { t } = useTranslation()
  const progressProject = useProgressBetwenDates(
    project.createdAt,
    project.deadline,
  )
  const amount = useMemo(() => {
    if (project.unReadNotifications === 0) {
      return undefined
    }
    if (project.unReadNotifications) {
      if (project.unReadNotifications > 0 && project.unReadNotifications < 100) {
        return project.unReadNotifications
      } else {
        return '99+'
      }
      return undefined
    }
  }, [project.unReadNotifications])
  return (
    <>
      <View className="mb-4 mr-6">
        {amount != undefined && (
          <View className="absolute -right-2 -top-3 z-50 h-24px w-24px items-center justify-center rounded-full bg-red">
            <Text variant={TextVariantTypes.WHITE_12}>{amount}</Text>
          </View>
        )}
        <View className="hborder-0.5 rounded-[8px] border-neutral bg-white ">
          {loading && (
            <View className="absolute z-40 h-full w-100% items-center justify-center rounded-[8px] bg-a-gray">
              <Spinner status="warning" size="giant" />
            </View>
          )}
          <View className="px-2 py-2">
            <View className="h-[38px] w-full flex-row items-center justify-between rounded-[8px] bg-black pr-1">
              <View className="flex flex-row items-center">
                <Text
                  variant={TextVariantTypes.INPUT_LABEL_BOLD_12}
                  className="mx-1 text-white"
                  style={{ fontWeight: 900 }}>
                  {truncatedName}
                </Text>
                {!disableFav && (
                  <ProjectFavouriteStar
                    state={project.favourite}
                    onToggleFavourite={() =>
                      toggleFavourite({ variables: { projectId: project.id } })
                    }
                  />
                )}
              </View>
              <Pressable
                className="mb-2 mt-2 flex-row items-center justify-between"
                onPress={() => isEditable && setShowStateModal(true)}>
                <ProjectStatusBadge
                  status={projectState}
                />
              </Pressable>
            </View>

            <View className="mt-4 flex flex-col justify-between lg:flex-row">
              <View>
                <Text variant={TextVariantTypes.NEUTRAL_12}>
                  {t('Projects.item.company')}
                </Text>
                <Text variant={TextVariantTypes.DEFAULT_14}>{truncatedCompany}</Text>
              </View>

              <View>
                <Text variant={TextVariantTypes.NEUTRAL_12} className="lg:text-right">
                  {t('Projects.item.location')}
                </Text>
                <Text variant={TextVariantTypes.DEFAULT_14} className="lg:text-right">
                  {city}, {address}
                </Text>
              </View>
            </View>
            <ProjectMembers
              isEditable={false}
              clients={clients}
              setClients={setClients}
              cooperators={cooperators}
              setCooperators={setCooperators}
              otherCompanyOwners={otherCompanyOwners}
              setOtherCompanyOwners={setOtherCompanyOwners}
            />
            {(role === UserRole.OWNER || role === UserRole.COOPERATOR) && (
              <View className="mb-2 flex flex-row justify-center items-end lg:items-end gap-3">
                <View className="flex flex-col justify-center">
                  <View className="flex w-auto flex-row items-center justify-center rounded-[12px] p-1">
                    <SmallCheckIcon />
                    <Text variant={TextVariantTypes.DEFAULT_16} className="ml-1">
                      {project.taskDetails?.completed || 0}
                    </Text>
                  </View>
                  <Text variant={TextVariantTypes.DEFAULT_12} className="text-center">
                    {t('Projects.item.completedTasks')}
                  </Text>
                </View>

                <View className="flex flex-col justify-center">
                  <View className="flex flex-row items-center justify-center">
                    <TodoIcon />
                    <Text variant={TextVariantTypes.DEFAULT_16} className="ml-1">
                      {project.taskDetails?.toDo || 0}
                    </Text>
                  </View>
                  <Text variant={TextVariantTypes.DEFAULT_12} className="text-center">{t('Projects.item.todoTasks')}</Text>
                </View>

                <View className="flex flex-col justify-center">
                  <View className="flex flex-row items-center justify-center rounded-[12px]  p-1">
                    <SandglassIcon />
                    <Text variant={TextVariantTypes.DEFAULT_16} className="ml-1">
                      {project.taskDetails?.inProgress || 0}
                    </Text>
                  </View>
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('Projects.item.inProgress')}</Text>
                </View>

                <View className="flex flex-col justify-center">
                  <View className="flex flex-row items-center justify-center rounded-[12px] p-1">
                    <AlertIcon />
                    <Text variant={TextVariantTypes.DEFAULT_16} className="ml-1">
                      {project.taskDetails?.dueDateAfterCurrent || 0}
                    </Text>
                  </View>
                  <Text variant={TextVariantTypes.DEFAULT_12} className="text-center">{t('Projects.item.due')}</Text>
                </View>
              </View>
            )}

            {project.deadline && (
              <View className="mb-3 flex flex-col justify-center">
                <Text variant={TextVariantTypes.DEFAULT_16} className="text-center">
                  {t('Projects.item.progress', { value: progressProject })}
                </Text>
                <MembersProgressBar progress={progressProject} />
                <View className="flex flex-row justify-between">
                  <Text variant={TextVariantTypes.NEUTRAL_14} className="text-center">
                    {formatDate(project.createdAt)}
                  </Text>
                  <Text variant={TextVariantTypes.NEUTRAL_14} className="text-center">
                    {formatDate(project.deadline)}
                  </Text>
                </View>
              </View>
            )}

            <View className="h-10px" />
            <Button text={t('Projects.item.goTo')} onPress={goToProject} />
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
