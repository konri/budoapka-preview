import { useMutation } from '@apollo/client'
import ArrowRightIcon from '@assets/icons/arrowRight.svg'
import BackArrow from '@assets/icons/backArrow.svg'
import CloseIcon from '@assets/icons/closeIcon.svg'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import PrimaryButton from '@components/Button/Button'
import CalendarPicker from '@components/Calendar/Calendar'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { ExpenseFeedContent } from '@components/ExpenseContent/ExpenseFeedContent'
import {
  formatDate,
  formatDateHoursAndMinutes,
  formatDateWithFullDay,
  formatDateWithHour,
} from '@components/Filters/DateRangeSelector'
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
import { Trans, useTranslation } from 'react-i18next'
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  SafeAreaView,
  View,
} from 'react-native'
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import FilesView from './FilesView'

import { ExpenseType } from '@/apollo/queries/expense.schema'
import { FeedComment } from '@/apollo/queries/overview.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { TagDTO } from '@/apollo/queries/tags.scehma'
import { UPDATE_TASK } from '@/apollo/queries/tasks.schema'
import { UploadedFileDto, UserDto } from '@/apollo/shared/model'
import { sortByDate } from '@/services/dateSort'
import { shouldTrimText, trimText } from '@/services/feed/trimText'
import { PhotoSection } from '@/services/renderFeedPhotos'
import { useTruncateName } from '@/services/useTruncateName'

export interface OverviewFeed {
  id: string
  type: FeedType
  title: string
  project: ProjectDTO
  description?: string
  createdAt: string
  isExpired?: boolean
  isCompanyExpired?: boolean
  creator: UserDto
  uploadedFiles?: UploadedFileDto[]
  comments?: FeedComment[]
  tags?: TagDTO[]

  showProjectDetails?: boolean
  showCreatedAt?: boolean
  showComments?: boolean
  addComments?: boolean

  // task
  assignee?: UserDto
  state?: TaskState
  dueDate?: string

  // client request
  assigneeOwner?: UserDto

  typeExpense?: ExpenseType
  price?: number
  userBy?: UserDto
}

interface FeedProps extends OverviewFeed {
  refetchFeeds: () => void
  isOpen: boolean
  setOpen: (open: boolean) => void
}

const FeedOverview = ({
  id,
  type = FeedType.OVERVIEW_UPDATED,
  title,
  createdAt,
  creator,
  project,
  description,
  comments,
  isExpired,
  isCompanyExpired,
  tags,
  uploadedFiles,
  assignee,
  state,
  dueDate,
  refetchFeeds,
  addComments,
  assigneeOwner,
  typeExpense,
  price,
  userBy,
  isOpen,
  setOpen,
}: FeedProps) => {
  const { t } = useTranslation()
  const router = useRouter()

  const [showCamera, setShowCamera] = useState(false)
  const scrollRef = useRef<ScrollView>(null)

  const date = new Date(createdAt)
  const sortedComments = comments && comments.length ? [...comments] : []

  sortedComments.sort((itemA, itemB) =>
    sortByDate(itemA.createdAt, itemB.createdAt),
  )

  const sortedTags = tags && tags.length ? [...tags] : []
  sortedTags.sort((a, b) => a.name.localeCompare(b.name))
  const creatorPicture = creator.picture

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore(
    (state) => state.clearStore,
  )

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
    dueDate ? new Date(dueDate).getTime() : undefined,
  )
  const [showCalendar, setShowCalendar] = React.useState(false)
  const [showStateModal, setShowStateModal] = useState(false)
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const initialRender = useRef(true)
  const [loading, setLoading] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false)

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
        refetchFeeds()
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
    if (!initialRender.current) {
      updateTask()
    }
    initialRender.current = false
  }, [assigneeState, stateState, dueDateState])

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
      })) || [],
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

  const closeModal = () => {
    // if (shouldRefresh.current) {
    //   refetchFeeds()
    //   shouldRefresh.current = false
    // }
    setOpen(false)
  }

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

  const feedContent = useMemo(() => {
    if (isExpired || isCompanyExpired) {
      return (
        <View className="p-4">
          <View className="flex justify-between ">
            <Text variant={TextVariantTypes.DEFAULT_16}>{titleState}</Text>

            <View className="flex-row justify-between">
              <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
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
              <Text
                className="w-full text-center"
                variant={TextVariantTypes.NEUTRAL_18}
              >
                {t(isCompanyExpired ? 'Feed.expiredCompany' : 'Feed.expired')}
              </Text>
            </View>
            <PrimaryButton
              text={t(
                isCompanyExpired
                  ? 'Feed.expiredCompanyButton'
                  : 'Feed.expiredButton',
              )}
              onPress={onExpiredFeedClick}
            />
          </View>
        </View>
      )
    }
    return (
      <View className="relative w-full flex-col justify-between p-1">
        <Text variant={TextVariantTypes.BOLD_16} className="mb-3">
          {project.name}
        </Text>
        {type !== FeedType.CLIENT_REQUEST && (
          <View className="flex justify-between ">
            <Text variant={TextVariantTypes.NEUTRAL_14}>
              {t('Feed.titleLabel')}
            </Text>
            {!editMode && (
              <Text variant={TextVariantTypes.DEFAULT_20}>{titleState}</Text>
            )}
            {editMode && (
              <TextInput
                value={titleState}
                onChangeText={setTitleState}
                className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px"
              />
            )}
          </View>
        )}
        {type === FeedType.CLIENT_REQUEST && (
          <View className="w-60%">
            <Text variant={TextVariantTypes.NEUTRAL_12}>
              {t('ClientRequest.feed.executive')}
            </Text>
            {assigneeOwner ? (
              <View className="w-auto">
                <View className="flex-row items-center justify-between py-3">
                  {assigneeOwner.picture && (
                    <MemberAvatar medium picture={assigneeOwner.picture} />
                  )}

                  <View className="flex-1 flex-row items-center justify-between">
                    <View className="ml-4">
                      <Text variant={TextVariantTypes.DEFAULT_14}>
                        {assigneeOwner.name}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>
                {t('ClientRequest.feed.noExecutive')}
              </Text>
            )}
          </View>
        )}

        {type === FeedType.TASK && (
          <>
            <View className="border-0.5 my-2 w-full border-inactive" />
            <View className="flex w-full flex-row justify-between">
              <Pressable
                className="w-60%"
                onPress={() => setShowAssigneeModal(true)}
              >
                <Text variant={TextVariantTypes.NEUTRAL_14}>
                  {t('Tasks.feed.taskExecutive')}
                </Text>
                {assigneeState ? (
                  <View className="w-auto">
                    <View className="flex-row items-center justify-between py-3">
                      {assigneeState.picture && (
                        <MemberAvatar picture={assigneeState.picture} />
                      )}

                      <View className="flex-1 flex-row items-center justify-between">
                        <View className="ml-4">
                          <Text variant={TextVariantTypes.DEFAULT_14}>
                            {assigneeState.name}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                ) : (
                  <Text variant={TextVariantTypes.DEFAULT_14}>
                    {t('Tasks.feed.noTaskExecutive')}
                  </Text>
                )}
              </Pressable>
              <Pressable
                className="flex-col"
                onPress={() => setShowCalendar(true)}
              >
                <View className="flex-row items-center">
                  <View className="mr-1 h-10px w-10px rounded-[8px] bg-mainAccent" />
                  <Text variant={TextVariantTypes.NEUTRAL_14}>
                    {t('Tasks.feed.dueDate')}
                  </Text>
                </View>
                {dueDateState ? (
                  <Text variant={TextVariantTypes.DEFAULT_14}>
                    {formatDate(new Date(dueDateState))}
                  </Text>
                ) : (
                  <Text variant={TextVariantTypes.DEFAULT_14}>
                    {t('Tasks.feed.noDueDate')}
                  </Text>
                )}
              </Pressable>
            </View>
          </>
        )}

        {type === FeedType.TASK && (
          <>
            <Pressable
              className="mb-2 mt-2 flex flex-row items-center justify-between"
              onPress={() => setShowStateModal(true)}
            >
              <Text variant={TextVariantTypes.NEUTRAL_14}>
                {t('Tasks.state.label')}
              </Text>
              <View className="flex-row items-center justify-between">
                {stateState && <TaskStatusBadge status={stateState} />}
              </View>
            </Pressable>
          </>
        )}
        <View className="border-0.5 my-2 w-full border-inactive" />

        {type != FeedType.FILE && (
          <>
            <Text variant={TextVariantTypes.NEUTRAL_14}>
              {t('Feed.descriptionLabel')}
            </Text>
            {!editMode && (
              <Pressable
                className="flex-row items-center justify-between"
                onPress={() => setIsDescriptionOpen(!isDescriptionOpen)}
              >
                <Text
                  className="max-w-[90%]"
                  variant={TextVariantTypes.DEFAULT_16}
                >
                  {shouldTrimText(descriptionState || '') && !isDescriptionOpen
                    ? trimText(descriptionState || '')
                    : descriptionState}
                </Text>
                {shouldTrimText(descriptionState || '') && (
                  <Animated.View style={rotationStyle}>
                    <BackArrow
                      fill={Colors.mainAccent}
                      width={16}
                      height={15}
                    />
                  </Animated.View>
                )}
              </Pressable>
            )}
            {editMode && (
              <TextInput
                value={descriptionState}
                onChangeText={setDescriptionState}
                multiline
                className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
              />
            )}
            <View className="border-0.5 my-2 w-full border-inactive" />
          </>
        )}

        {type === FeedType.EXPENSE && (
          <ExpenseFeedContent
            expenseId={id}
            expenseType={typeExpense!}
            price={price!}
            userBy={userBy}
            refetch={refetchFeeds}
          />
        )}

        {!!images.length && (
          <View className="my-3">
            <PhotoSection openGallery={openGallery} files={images} />
          </View>
        )}

        {!!tags?.length && <TagsFeedView tags={sortedTags} />}
        {!!files.length && <FilesView files={files} />}

        {type === FeedType.TASK && !editMode && (
          <Pressable
            className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4"
            onPress={() => setEditMode(true)}
          >
            <Text variant={TextVariantTypes.DEFAULT_14}>
              {t('Projects.edit')}
            </Text>
            <EditSquareIcon width={12} height={12} />
          </Pressable>
        )}

        {type === FeedType.TASK && editMode && (
          <Pressable
            onPress={saveProjectDetails}
            className="mt-2 h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent"
          >
            <Text variant={TextVariantTypes.WHITE_17}>
              {t('Projects.save')}
            </Text>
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
    assigneeOwner,
    isCompanyExpired,
    onExpiredFeedClick,
    type,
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
    typeExpense,
    price,
    userBy,
    files,
    saveProjectDetails,
    sortedComments,
    refetchFeeds,
  ])
  const truncatedName = useTruncateName(creator.name, 20)
  return (
    <Modal animationType="slide" transparent visible={isOpen && !showCamera}
    >
      <View className={`flex-1 bg-black/50 backdrop-blur-sm`}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <SafeAreaView className="flex-1 mx-3">
            {loading && (
              <View className="flex-1 w-full items-center justify-center">
                <Spinner status="warning" />
              </View>
            )}
            <ScrollView
              className="flex-1"
              ref={scrollRef}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                width: '100%',
                alignItems: 'center',
                paddingBottom: 100,
              }}
            >
          <View className="mx-3 h-auto w-full rounded-[8px] border border-inactive bg-mainBg ">
            <View className="mx-3 h-[48px] flex-row items-center justify-between border-b border-mainAccent px-1 lg:px-5">
              <View className="flex flex-row items-center gap-1">
                <Text variant={TextVariantTypes.BOLD_16}>{project.name}</Text>
                <ArrowRightIcon width={12} height={12} fill="#EB590D" />
                <Text variant={TextVariantTypes.DEFAULT_16}>
                  {t('Journal.overview')}
                </Text>
              </View>
              <Pressable
                onPress={closeModal}
                className="h-10 w-10 items-start justify-center"
              >
                <CloseIcon />
              </Pressable>
            </View>
            <View className="flex flex-col justify-between px-2 lg:flex-row">
              <View className="w-full lg:w-[48%]">
                <Text variant={TextVariantTypes.BOLD_16} className="mb-2">
                  {formatDateWithHour(date, i18n.language)}
                </Text>
                <View className="mb-2 flex-row items-center gap-3">
                  <View className="h-24px w-32px items-center justify-center">
                    <MemberAvatar
                      picture={
                        creatorPicture
                          ? creatorPicture[4] === ':'
                            ? `${creatorPicture?.slice(0, 4)}s${creatorPicture?.slice(4)}`
                            : creatorPicture
                          : ''
                      }
                      medium
                    />
                  </View>
                  <Text variant={TextVariantTypes.DEFAULT_14}>
                    <Trans
                      i18nKey={`Feed.title.${type}`}
                      components={{
                        Bold: <Text variant={TextVariantTypes.BOLD_16} />,
                      }}
                      values={{
                        name: truncatedName,
                        amount: uploadedFiles?.length || 0,
                      }}
                    />
                  </Text>

                  <View className="h-[1px] flex-1 bg-neutral" />
                  <Text variant={TextVariantTypes.NEUTRAL_14}>
                    {formatDateHoursAndMinutes(date, i18n.language)}
                  </Text>
                </View>

                <View className="flex w-full flex-row">
                  <View
                    className="ml-[12px] h-full w-[6px] flex-shrink-0"
                    style={{ backgroundColor: project.color }}
                  />
                  <View className="flex-1 pl-4">
                    {loading && (
                      <View className="absolute z-40 h-full w-100% items-center justify-center rounded-[8px] bg-a-gray">
                        <Spinner status="warning" size="giant" />
                      </View>
                    )}
                    {feedContent}
                  </View>
                </View>
              </View>
              <View className="relative w-full lg:w-[48%]">
                {!isExpired && !isCompanyExpired && type !== FeedType.FILE && (
                  <CommentsView
                    type={type}
                    addComments={addComments}
                    comments={sortedComments}
                    project={project}
                    feedTitle={title}
                    feedId={id}
                    refetchFeeds={refetchFeeds}
                    setIsCameraOpen={(isOpen) => setShowCamera(!isOpen)}
                    scrollingRef={scrollRef}
                    commentText={commentText}
                    setCommentText={setCommentText}
                    isAddCommentModalOpen={isAddCommentModalOpen}
                    setIsAddCommentModalOpen={setIsAddCommentModalOpen}
                  />
                )}
              </View>
            </View>

            {isGalleryOpen && (
              <GalleryView
                isOpen={isGalleryOpen}
                closeGallery={closeGallery}
                initialIndex={initialGalleryItemIndex}
              />
            )}

            {type === FeedType.TASK && (
              <>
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
              </>
            )}
          </View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  )
}

export default FeedOverview
