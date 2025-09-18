import { useLazyQuery, useMutation, useQuery } from '@apollo/client'
import ArrowRightIcon from '@assets/icons/arrowRight.svg'
import BackArrow from '@assets/icons/backArrow.svg'
import CloseIcon from '@assets/icons/closeIcon.svg'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import PrimaryButton from '@components/Button/Button'
import CalendarPicker from '@components/Calendar/Calendar'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { formatDate, formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import MembersProgressBar from '@components/Members/MembersProgressBar'
import CommentsView from '@components/OverviewScreen/CommentsView'
import { FeedType } from '@components/OverviewScreen/Feed'
import GalleryView from '@components/OverviewScreen/GalleryView'
import TagsFeedView from '@components/OverviewScreen/TagsFeedView'
import AssigneePickerModal from '@components/TaskContent/AssigneePickerModal'
import TaskStateIcon from '@components/TaskContent/TaskStateIcon'
import TaskStateModal from '@components/TaskContent/TaskStateModal'
import { TaskStatusBadge } from '@components/shared/TaskStatusDropdown'
import Text from '@components/shared/Text'
import { TaskState } from '@config/model/taskState'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, TextInput, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import FilesView from './FilesView'

import {
  GET_TASK_BY_ID,
  GetTaskByIdQueryResponse,
  TaskDto,
  UPDATE_TASK,
} from '@/apollo/queries/tasks.schema'
import { UploadedFileDto } from '@/apollo/shared/model'
import { sortByDate } from '@/services/dateSort'
import { shouldTrimText, trimText } from '@/services/feed/trimText'
import { PhotoSection } from '@/services/renderFeedPhotos'
import { useCalculateDaysBetweenDates } from '@/services/useCalculateDaysBetweenDates'
import { useProgressBetwenDates } from '@/services/useProgressBetwenDates'
import { useTruncateName } from '@/services/useTruncateName'

interface TaskOverviewProps extends TaskDto {
  refetchFeeds: () => void
  isOpen: boolean
  setOpen: (open: boolean) => void
}

const TaskOverview = ({
  id,
  title,
  createdAt,
  creator,
  project,
  description,
  comments: commentsInit,
  isExpired,
  isCompanyExpired,
  tags,
  uploadedFiles,
  assignee,
  state,
  dueDate,
  isOpen,
  setOpen,
  refetchFeeds,
}: TaskOverviewProps) => {
  const { t } = useTranslation()
  const router = useRouter()

  const [showCamera, setShowCamera] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false)

  const sortedTags = tags && tags.length ? [...tags] : []
  sortedTags.sort((a, b) => a.name.localeCompare(b.name))

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)

  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)
  const [files, setFiles] = useState<UploadedFileDto[]>([])
  const [images, setImages] = useState<UploadedFileDto[]>([])

  // task update
  const [updateTaskRequest] = useMutation(UPDATE_TASK)

  const [editMode, setEditMode] = useState<boolean>(false)
  const [titleState, setTitleState] = useState(title)
  const [descriptionState, setDescriptionState] = useState(description)
  const [assigneeState, setAssigneeState] = useState(assignee)
  const [stateState, setStateState] = useState(state)
  const [dueDateState, setDueDateState] = useState<number | undefined>(
    dueDate ? new Date(dueDate).getTime() : undefined
  )
  const [comments, setComments] = useState(commentsInit)
  const [showCalendar, setShowCalendar] = React.useState(false)
  const [showStateModal, setShowStateModal] = useState(false)
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const initialRender = useRef(true)
  const shouldRefresh = useRef(false)
  const [loading, setLoading] = useState(false)
  const scrollingRef = useRef<ScrollView>(null)

  const sortedComments = useMemo(() => {
    const raw = comments && comments.length ? [...comments] : []
    raw.sort((itemA, itemB) => sortByDate(itemA.createdAt, itemB.createdAt))
    return raw
  }, [comments])

  const [executeQuery, { data, loading: taskOverviewLoading, error }] =
    useLazyQuery<GetTaskByIdQueryResponse>(GET_TASK_BY_ID)

  const onClear = () => {
    setDueDateState(undefined)
    setShowCalendar(false)
  }
  const onApply = (selectedDays: number[]) => {
    setDueDateState(selectedDays[0])
    setShowCalendar(false)
  }

  const updateTask = () => {
    setLoading(true)
    updateTaskRequest({
      variables: {
        id,
        title: titleState,
        description: descriptionState,
        uploadedFiles: uploadedFiles?.map((file) => file.id),
        tags: tags?.map((tag) => tag.id),
        assigneeId: assigneeState?.id || assigneeState?.userId,
        dueDate: dueDateState ? new Date(dueDateState) : undefined,
        state: stateState,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Tasks.updateSuccess', { title }),
          position: 'bottom',
        })
        shouldRefresh.current = true
      })
      .catch((error) => {
        console.error('update Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('Tasks.updateError', { title }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (assigneeState?.id !== assignee?.id) {
      setAssigneeState(assignee)
    }
    if (stateState !== state) {
      setStateState(state)
    }
    if (dueDate && dueDateState !== new Date(dueDate).getTime()) {
      setDueDateState(new Date(dueDate).getTime())
    }
  }, [assignee, state, dueDate])

  const saveProjectDetails = () => {
    updateTask()
    setEditMode(false)
  }
  const closeModal = () => {
    if (shouldRefresh.current) {
      refetchFeeds()
      shouldRefresh.current = false
    }
    setOpen(false)
  }

  const refetchTaskAfterAddComment = useCallback(() => {
    executeQuery({
      variables: { id },
      fetchPolicy: 'network-only',
    }).then((response) => {
      const task = response?.data?.getTaskById
      if (!task) {
        return
      }
      setComments(task.comments)
      shouldRefresh.current = true
    })
  }, [id])

  const rotation = useSharedValue(270)

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }))

  useEffect(() => {
    const parsedFiles: UploadedFileDto[] = []
    const parsedImages: UploadedFileDto[] = []

    uploadedFiles?.forEach((file) => {
      // if (file.fileName?.slice(-3) === 'pdf') {
      //   parsedFiles.push(file)
      // } else {
      parsedImages.push(file)
      // }
    })

    setFiles(parsedFiles)
    setImages(parsedImages)
  }, [uploadedFiles])

  useEffect(() => {
    if (isDescriptionOpen) {
      rotation.value = withTiming(90)
    } else {
      rotation.value = withTiming(270)
    }
  }, [isDescriptionOpen])

  const openGallery = useCallback((index: number) => {
    addFiles(
      uploadedFiles?.map((file) => ({
        name: file.fileName,
        uri: file.filePath,
      })) || []
    )
    setInitialGalleryItemIndex(index)
    setIsGalleryOpen(true)
  }, [])

  const closeGallery = useCallback(() => {
    setIsGalleryOpen(false)
    setTimeout(() => {
      clearUploadedFilesStore()
    }, 200)
  }, [])

  const onExpiredFeedClick = useCallback(() => {
    if (isCompanyExpired) {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription',
        params: { canGoBack: true },
      })
    } else if (isExpired) {
      console.log('expired', JSON.stringify(project))
      router.navigate({
        pathname: '/(withoutDrawer)/subscription/contactCompany',
        params: {
          companyId: project?.company?.id,
          projectId: project?.id,
          companyName: project?.company?.name,
          logoPath: project?.company?.logo?.filePath,
        },
      })
    }
  }, [isCompanyExpired, isExpired, project])

  const progressBetwenDates = useProgressBetwenDates(
    createdAt,
    dueDateState ? new Date(dueDateState) : undefined
  )
  const daysLeft = useCalculateDaysBetweenDates(
    new Date(),
    dueDateState ? new Date(dueDateState) : undefined
  )

  const feedContent = useMemo(() => {
    if (isExpired || isCompanyExpired) {
      return (
        <View className="p-4">
          <View className="flex justify-between ">
            <Text variant={TextVariantTypes.DEFAULT_16}>{titleState}</Text>

            <View className="flex-row justify-between">
              <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
              <View
                className="h-16px w-16px rounded-[8px]"
                style={{ backgroundColor: project.color }}
              />
            </View>
          </View>
          <View className="border-0.5 my-2 w-full border-inactive" />

          <View className="flex h-[200px] w-full items-center">
            <Image
              source={require('@assets/img/noContent.webp')}
              style={{
                resizeMode: 'contain',
                maxWidth: 200,
                maxHeight: 200,
              }}
            />
          </View>

          <View className="mb-4 ">
            <Text className="w-full text-center" variant={TextVariantTypes.NEUTRAL_18}>
              {t(isCompanyExpired ? 'Feed.expiredCompany' : 'Feed.expired')}
            </Text>
          </View>
          <PrimaryButton
            text={t(isCompanyExpired ? 'Feed.expiredCompanyButton' : 'Feed.expiredButton')}
            onPress={onExpiredFeedClick}
          />
        </View>
      )
    }
    return (
      <View className="relative w-full flex-col justify-between p-4">
        <View className="flex w-full flex-row items-center justify-between">
          <View className="flex flex-col">
            <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Tasks.item.creator')}</Text>
            <View className="">
              <View className="flex-row items-center justify-between py-1">
                {creator.picture && <MemberAvatar medium picture={creator.picture} />}

                <View className="flex-1 flex-row items-center justify-between">
                  <Text variant={TextVariantTypes.DEFAULT_14}>{creator.name}</Text>
                </View>
              </View>
            </View>
          </View>
          <Pressable onPress={() => editMode && setShowAssigneeModal(true)}>
            <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Tasks.feed.taskExecutive')}</Text>
            {assigneeState ? (
              <View className="">
                <View className="flex-row items-center justify-between py-1">
                  {assigneeState.picture && <MemberAvatar medium picture={assigneeState.picture} />}

                  <View className="flex-1 flex-row items-center justify-between">
                    <Text variant={TextVariantTypes.DEFAULT_14}>{assigneeState.name}</Text>
                  </View>
                </View>
              </View>
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Tasks.feed.noTaskExecutive')}</Text>
            )}
          </Pressable>
        </View>

        <View className="mb-2 w-full">
          <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Tasks.PostUpdate.title')}</Text>
          {!editMode && <Text variant={TextVariantTypes.BOLD_16}>{titleState}</Text>}
          {editMode && (
            <TextInput
              value={titleState}
              onChangeText={setTitleState}
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px"
            />
          )}
        </View>

        <Text variant={TextVariantTypes.NEUTRAL_12}>{t('Tasks.item.task')}</Text>
        {!editMode && (
          <Pressable
            className="mb-4 flex-row items-center justify-between"
            onPress={() => setIsDescriptionOpen(!isDescriptionOpen)}>
            <Text className="max-w-[90%]" variant={TextVariantTypes.DEFAULT_16}>
              {shouldTrimText(descriptionState || '') && !isDescriptionOpen
                ? trimText(descriptionState || '')
                : descriptionState}
            </Text>
            {shouldTrimText(descriptionState || '') && (
              <Animated.View style={rotationStyle}>
                <BackArrow fill={Colors.mainAccent} width={16} height={15} />
              </Animated.View>
            )}
          </Pressable>
        )}
        {editMode && (
          <TextInput
            value={descriptionState}
            onChangeText={setDescriptionState}
            multiline
            className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px"
          />
        )}

        {!!images.length && (
          <View className="mb-3">
            <PhotoSection openGallery={openGallery} files={images} />
          </View>
        )}

        {!!files.length && <FilesView files={files} />}
        {!!tags?.length && <TagsFeedView tags={sortedTags} />}

        <View className="flex rounded-[8px] bg-white p-4">
          <Pressable
            className="mb-2 mt-2 flex w-full items-center justify-center"
            onPress={() => setShowStateModal(true)}>
            <View className="flex-row items-center justify-between">
              <TaskStatusBadge status={stateState} />
            </View>
          </Pressable>

          {dueDate ? (
            <>
              <Text variant={TextVariantTypes.NEUTRAL_12} className="mb-1 w-full text-center">
                {t('Tasks.item.daysLeft', { days: daysLeft > 0 ? daysLeft : 0 })}
              </Text>
              <View className="mb-3 w-full">
                <MembersProgressBar progress={progressBetwenDates} />
              </View>
            </>
          ) : (
            <Text variant={TextVariantTypes.BOLD_12}>{t('Tasks.item.noDueDate')}</Text>
          )}

          <View className="w-full flex-col lg:flex-row justify-between">
            <View className="flex">
              <Text variant={TextVariantTypes.BOLD_12} className="uppercase">
                {t('Tasks.item.created')}
              </Text>
              <Text variant={TextVariantTypes.DEFAULT_14}>
                {formatDateWithFullDay(new Date(createdAt), i18n.language)}
              </Text>
            </View>
            <View className="flex">
              <Text variant={TextVariantTypes.BOLD_12} className="uppercase">
                {t('Tasks.item.dueDate')}
              </Text>
              <Pressable className="flex-col" onPress={() => setShowCalendar(true)}>
                {dueDateState ? (
                  <Text variant={TextVariantTypes.DEFAULT_14}>
                    {formatDateWithFullDay(new Date(dueDateState), i18n.language)}
                  </Text>
                ) : (
                  <Text variant={TextVariantTypes.DEFAULT_14}>{t('Tasks.feed.noDueDate')}</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>

        {!editMode && (
          <Pressable
            className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4 "
            onPress={() => setEditMode(true)}>
            <Text variant={TextVariantTypes.DEFAULT_14}>{t('Projects.edit')}</Text>
            <EditSquareIcon width={16} height={16} />
          </Pressable>
        )}

        {editMode && (
          <Pressable
            onPress={saveProjectDetails}
            className="mt-2 h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
            <Text variant={TextVariantTypes.WHITE_17}>{t('Projects.save')}</Text>
          </Pressable>
        )}
      </View>
    )
  }, [
    editMode,
    titleState,
    setTitleState,
    project.name,
    project.color,
    isExpired,
    isCompanyExpired,
    onExpiredFeedClick,
    t,
    assigneeState,
    setShowAssigneeModal,
    setShowCalendar,
    dueDateState,
    formatDate,
    stateState,
    setShowStateModal,
    isDescriptionOpen,
    setIsDescriptionOpen,
    descriptionState,
    shouldTrimText,
    trimText,
    rotationStyle,
    images,
    openGallery,
    tags,
    sortedTags,
    files,
    saveProjectDetails,
    sortedComments,
    refetchFeeds,
    progressBetwenDates,
    daysLeft,
  ])

  return (
    <Modal animationType="slide" transparent visible={isOpen && !showCamera}>
       <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
      {loading && (
        <View className="flex-1 w-full items-center justify-center">
          <Spinner status="warning" />
        </View>
      )}
      <View className="absolute left-0 top-0 flex-1 w-full bg-black opacity-50" />
      <SafeAreaView className="flex-1 bg-mainBg">
      <ScrollView
        ref={scrollingRef}
        className="scrollbar-hide flex-1 backdrop-blur-sm lg:mx-6 lg:mt-8"
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}>
        <View className="h-auto w-full rounded-[8px] border border-inactive bg-mainBg px-2 py-3 lg:m-2 lg:px-0 lg:px-[24px] ">
          <View className="mb-4 h-[48px]  flex-row items-center justify-between border-b border-mainAccent px-5 pb-3">
            <View className="flex flex-row items-center gap-1">
              <Text variant={TextVariantTypes.BOLD_16}>{project.name}</Text>
              <ArrowRightIcon width={12} height={12} fill="#EB590D" />
              <Text variant={TextVariantTypes.DEFAULT_16}>{t('Tasks.item.title')}</Text>
            </View>
            <Pressable onPress={closeModal} className="h-10 w-10 items-start justify-center">
              <CloseIcon />
            </Pressable>
          </View>
          <View className="flex w-full flex-col lg:flex-row lg:justify-between">
            <View className="w-full lg:w-[48%]">{feedContent}</View>
            {!isExpired && !isCompanyExpired && (
              <View className="w-full lg:w-[48%]">
                <CommentsView
                  type={FeedType.TASK}
                  comments={sortedComments}
                  project={project}
                  feedTitle={title}
                  feedId={id}
                  scrollingRef={scrollingRef}
                  setIsCameraOpen={(isOpen) => setShowCamera(!isOpen)}
                  commentText={commentText}
                  setCommentText={setCommentText}
                  isAddCommentModalOpen={isAddCommentModalOpen}
                  setIsAddCommentModalOpen={setIsAddCommentModalOpen}
                  refetchFeeds={refetchTaskAfterAddComment}
                />
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      </SafeAreaView>
      {isGalleryOpen && (
        <GalleryView
          isOpen={isGalleryOpen}
          closeGallery={closeGallery}
          initialIndex={initialGalleryItemIndex}
        />
      )}

      <CalendarPicker
        nonWorkingDays={[]}
        visible={showCalendar}
        singleDaySelection
        selectedDates={dueDateState ? [dueDateState] : []}
        onApply={onApply}
        onClear={onClear}
        onCancel={() => setShowCalendar(false)}
      />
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
      {showAssigneeModal && (
        <AssigneePickerModal
          assigneeIdSelected={assigneeState?.id}
          isModalOpen={showAssigneeModal}
          setIsModalOpen={setShowAssigneeModal}
          setAssignee={setAssigneeState}
          projectId={project.id}
        />
      )}
      </KeyboardAvoidingView>
    </Modal>
  )
}

export default TaskOverview
