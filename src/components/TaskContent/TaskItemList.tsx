import { useMutation } from '@apollo/client'
import PrimaryButton from '@components/Button/Button'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import MembersProgressBar from '@components/Members/MembersProgressBar'
import TagsFeedView from '@components/OverviewScreen/TagsFeedView'
import TaskOverview from '@components/OverviewScreen/TaskOverview'
import TaskStateIcon from '@components/TaskContent/TaskStateIcon'
import TaskStateModal from '@components/TaskContent/TaskStateModal'
import { TaskStatusBadge } from '@components/shared/TaskStatusDropdown'
import Text from '@components/shared/Text'
import { TaskState } from '@config/model/taskState'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useUserStore } from '@store/user'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Pressable, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { TaskDto, UPDATE_TASK } from '@/apollo/queries/tasks.schema'
import { isMobile } from '@/services/mobile.service'
import { useCalculateDaysBetweenDates } from '@/services/useCalculateDaysBetweenDates'
import { useProgressBetwenDates } from '@/services/useProgressBetwenDates'
import { useTruncateName } from '@/services/useTruncateName'

interface TaskItemProps {
  task: TaskDto
  isDark: boolean
  refetch: () => void
}

const TaskItemList = ({ task, isDark, refetch }: TaskItemProps) => {
  const { t } = useTranslation()
  const router = useRouter()

  const userId = useUserStore((state) => state.id)
  const role = useUserStore((state) => state.role)
  const initialRender = useRef(true)
  const [stateState, setStateState] = useState<TaskState>(task.state || TaskState.TO_DO)
  const [showStateModal, setShowStateModal] = useState(false)
  const [showDetalis, setShowDetails] = useState(false)
  const [loading, setLoading] = useState(false)
  const isEditable = useMemo(() => {
    return role === UserRole.OWNER || role === UserRole.ADMIN || task.assignee?.userId === userId
  }, [role, task])

  const sortedTags = task.tags && task.tags.length ? [...task.tags] : []

  const [updateTaskRequest] = useMutation(UPDATE_TASK)

  const updateTask = () => {
    setLoading(true)
    updateTaskRequest({
      variables: {
        id: task.id,
        title: task.title,
        description: task.description,
        uploadedFiles: task.uploadedFiles?.map((file) => file.id),
        tags: task.tags?.map((tag) => tag.id),
        assigneeId: task.assignee?.id,
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
        state: stateState,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Tasks.updateSuccess', { title: task.title }),
          position: 'bottom',
        })
      })
      .catch((error) => {
        console.error('update Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('Tasks.updateError', { title: task.title }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!initialRender.current) {
      updateTask()
    }
    initialRender.current = false
  }, [stateState])

  const showTaskDetails = () => {
    setShowDetails(true)
  }
  const { isExpired, isCompanyExpired } = task
  const onExpiredFeedClick = useCallback(() => {
    if (isCompanyExpired) {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription',
        params: { canGoBack: true },
      })
    } else if (isExpired) {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription/contactCompany',
        params: {
          companyId: task.project?.company?.id,
          projectId: task.project?.id,
          companyName: task.project?.company?.name,
          logoPath: task.project?.company?.logo?.filePath,
        },
      })
    }
  }, [isCompanyExpired, isExpired, task.project])

  const progressBetwenDates = task.dueDate
    ? useProgressBetwenDates(task.createdAt, task.dueDate)
    : undefined
  const daysLeft = task.dueDate ? useCalculateDaysBetweenDates(new Date(), task.dueDate) : undefined
  const titleTruncated = useTruncateName(task.title, 30)
  const descriptionTruncated = useTruncateName(task.description || '', 40)

  if (isExpired || isCompanyExpired) {
    return (
      <View
        className={`mb-4 flex min-h-[50px] w-full flex-col items-center justify-between border border-[#DCDCDC] px-3 lg:mb-0 lg:flex-row lg:border-b-0 ${isDark && !isMobile ? 'bg-[#EAEAEA]' : 'bg-white'}`}>
        <View className="flex h-[38px] flex-row items-center">
          <Image
            source={require('@assets/img/noContent.webp')}
            style={{
              resizeMode: 'contain',
              maxWidth: 100,
              maxHeight: 38,
            }}
          />
          <Text variant={TextVariantTypes.DEFAULT_16}>{task.title}</Text>
        </View>

        <View className="flex flex-row items-center">
          <View className="w-[200px]">
            <Text variant={TextVariantTypes.ERROR_16}>
              {t(isCompanyExpired ? 'Feed.expiredCompany' : 'Feed.expired')}
            </Text>
          </View>
          <View className="w-[300px]">
            <PrimaryButton
              text={t(isCompanyExpired ? 'Feed.expiredCompanyButton' : 'Feed.expiredButton')}
              onPress={onExpiredFeedClick}
            />
          </View>
        </View>
      </View>
    )
  }

  return (
    <>
      <View className="flex w-full flex-row items-center ">
        <View
          className={`mb-4 rounded-[8px] lg:rounded-none flex min-h-[50px] w-full flex-col items-center justify-between border border-[#DCDCDC] px-3 lg:mb-0 lg:flex-row lg:border-b-0 ${isDark && !isMobile ? 'bg-[#EAEAEA]' : 'bg-white'}`}>
          {task.comments.length > 0 && (
            <Pressable
              className="absolute -top-2 right-0 z-50 h-24px w-24px items-center justify-center rounded-full bg-red"
              onPress={showTaskDetails}>
              <Text variant={TextVariantTypes.WHITE_14}>{task.comments.length}</Text>
            </Pressable>
          )}
          <View className="flex w-full   lg:justify-center  lg:px-2 lg:w-[20%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Tasks.item.title')}
            </Text>
            <Text variant={TextVariantTypes.BOLD_16}>{titleTruncated}</Text>
            {/*<Text variant={TextVariantTypes.DEFAULT_14}>{descriptionTruncated}</Text>*/}
          </View>

          <View className="mt-3 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:px-1 lg:w-[20%] ">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Tasks.item.assignee')}
            </Text>
            {task.assignee ? (
              <View className="w-auto">
                <View className="flex-row justify-between py-3">
                  {task.assignee.picture && (
                    <>
                      <View className="hidden lg:flex">
                        <MemberAvatar medium picture={task.assignee.picture} />
                      </View>
                      <View className="flex lg:hidden">
                        <MemberAvatar small picture={task.assignee.picture} />
                      </View>
                    </>
                  )}

                  <View className="ml-1 flex-1 flex-row items-center justify-between">
                    <Text variant={TextVariantTypes.DEFAULT_14}>{task.assignee.name}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Tasks.feed.noTaskExecutive')}</Text>
            )}
          </View>

          <View className="mt-3  flex w-full justify-center border-[#DCDCDC] lg:mt-0  lg:items-center lg:w-[20%] ">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Tasks.item.tags')}
            </Text>
            {!!task.tags?.length && <TagsFeedView tags={sortedTags} listView />}
            {task.tags.length === 0 && (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Tasks.item.noTags')}</Text>
            )}
          </View>

          <View className="mt-3 flex w-full justify-center border-[#DCDCDC] lg:mt-0  lg:items-center lg:w-[20%] ">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Tasks.item.dueDate')}
            </Text>
            {task.dueDate ? (
              <>
                {/*<View className="w-full px-3">*/}
                {/*  <MembersProgressBar progress={progressBetwenDates} />*/}
                {/*</View>*/}
                <Text variant={TextVariantTypes.BOLD_12}>
                  {formatDateWithFullDay(new Date(task.dueDate), i18n.language)}
                </Text>
                <Text variant={TextVariantTypes.NEUTRAL_12}>
                  {t('Tasks.item.daysLeft', { days: daysLeft > 0 ? daysLeft : 0 })}
                </Text>
              </>
            ) : (
              <Text variant={TextVariantTypes.BOLD_12}>{t('Tasks.item.noDueDate')}</Text>
            )}
          </View>
          <View className="mt-3 flex w-full justify-center border-[#DCDCDC] lg:mt-0  lg:items-center lg:w-[10%] ">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Tasks.item.status')}
            </Text>
            <Pressable
              className="mb-2 mt-2 flex flex-row items-center justify-between"
              onPress={() => isEditable && setShowStateModal(true)}>
              <TaskStatusBadge status={stateState} />
            </Pressable>
          </View>
          <View className="mb-2 mt-3 flex w-full justify-center border-[#DCDCDC] lg:m-0 lg:mt-0 lg:items-center lg:px-2 lg:w-[10%]">
            <Pressable onPress={showTaskDetails}>
              <Text variant={TextVariantTypes.BOLD_12} className="!text-mainAccent">
                {t('Tasks.item.show')}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
      <TaskStateModal
        state={stateState!}
        confirm={(state: TaskState) => {
          setStateState(state)
          setShowStateModal(false)
        }}
        open={showStateModal}
        close={() => {
          setShowStateModal(false)
        }}
      />
      <TaskOverview
        {...task}
        refetchFeeds={refetch}
        isOpen={showDetalis}
        setOpen={setShowDetails}
      />
    </>
  )
}

export default TaskItemList
