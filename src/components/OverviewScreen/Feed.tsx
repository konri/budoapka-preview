import { useMutation } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import BackArrow from '@assets/icons/backArrow.svg'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import PrimaryButton from '@components/Button/Button'
import CalendarPicker from '@components/Calendar/Calendar'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { ExpenseFeedContent } from '@components/ExpenseContent/ExpenseFeedContent'
import {
  formatDate,
  formatDateHoursAndMinutes,
  formatDateWithFullDay,
} from '@components/Filters/DateRangeSelector'
import CommentsView from '@components/OverviewScreen/CommentsView'
import FeedOverview from '@components/OverviewScreen/FeedOverview'
import GalleryView from '@components/OverviewScreen/GalleryView'
import TagsFeedView from '@components/OverviewScreen/TagsFeedView'
import AssigneePickerModal from '@components/TaskContent/AssigneePickerModal'
import TaskStateModal from '@components/TaskContent/TaskStateModal'
import { TaskStatusBadge } from '@components/shared/TaskStatusDropdown'
import Text from '@components/shared/Text'
import { TaskState } from '@config/model/taskState'
import colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Image, Pressable, ScrollView, TextInput, View } from 'react-native'
import Animated, {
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

export enum FeedType {
  OVERVIEW_UPDATED = 'FEED',
  TASK = 'TASK',
  FILE = 'FILE',
  REVIEW = 'REVIEW',
  SHOPPING_ITEM = 'SHOPPING_ITEM',
  CLIENT_REQUEST = 'CLIENT_REQUEST',
  EXPENSE = 'EXPENSE',
}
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

  // expense
  userBy?: UserDto
  price?: number
  typeExpense?: ExpenseType

  scrollRef?: React.RefObject<ScrollView>
}

interface FeedProps extends OverviewFeed {
  refetchFeeds: () => void
}

const Feed = (props: FeedProps) => {
  const {
      id,
      type = FeedType.OVERVIEW_UPDATED,
      showProjectDetails = true,
      showCreatedAt = true,
      showComments = true,
      addComments = true,
      assigneeOwner,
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
      userBy,
      price,
      scrollRef,
      typeExpense,
      refetchFeeds,
  } = props
  const { t } = useTranslation()
  const router = useRouter()

  const date = new Date(createdAt)
  const sortedComments = comments && comments.length ? [...comments] : []

  sortedComments.sort((itemA, itemB) => sortByDate(itemA.createdAt, itemB.createdAt))

  const sortedTags = tags && tags.length ? [...tags] : []
  sortedTags.sort((a, b) => a.name.localeCompare(b.name))
  const creatorPicture = creator?.picture 

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)

  const [showCamera, setShowCamera] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false)

  
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)
  const [files, setFiles] = useState<UploadedFileDto[]>([])
  const [images, setImages] = useState<UploadedFileDto[]>([])

  const [overviewOpen, setOverviewOpen] = useState(false)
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
  const [showCalendar, setShowCalendar] = React.useState(false)
  const [showStateModal, setShowStateModal] = useState(false)
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const initialRender = useRef(true)
  const [loading, setLoading] = useState(false)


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
          uri: file.filePath.replace('http://', 'https://'),
        })) || []
    )
    setInitialGalleryItemIndex(index)
    setIsGalleryOpen(true)
  }, [uploadedFiles, addFiles])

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
        params: { canGoBack: 'true' },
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
                <Text variant={TextVariantTypes.DEFAULT_16}>{titleState}</Text>
                {showProjectDetails && (
                    <>
                        <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
                        <View className="h-[1px] my-2 w-full bg-gray-300" />
                    </>
                )}
                <View className="h-[200px] items-center justify-center">
                    <Image
                        source={require('@assets/img/noContent.webp')}
                        className="max-w-[200px] max-h-[200px]"
                        resizeMode="contain"
                    />
                </View>
                <Text
                    className="text-center my-2"
                    variant={TextVariantTypes.NEUTRAL_18}
                >
                    {t(isCompanyExpired ? 'Feed.expiredCompany' : 'Feed.expired')}
                </Text>
                <PrimaryButton
                    text={t(
                        isCompanyExpired
                            ? 'Feed.expiredCompanyButton'
                            : 'Feed.expiredButton',
                    )}
                    onPress={onExpiredFeedClick}
                />
            </View>
        )
    }

    return (
        <View className="flex-col space-y-2 p-1">
            {showProjectDetails && (
                <Text variant={TextVariantTypes.BOLD_16} className="mb-2">
                    {project.name}
                </Text>
            )}

            {type !== FeedType.CLIENT_REQUEST && (
                <View>
                    <Text variant={TextVariantTypes.NEUTRAL_12}>
                        {t('Feed.titleLabel')}
                    </Text>
                    {!editMode ? (
                        <Text variant={TextVariantTypes.DEFAULT_17}>{titleState}</Text>
                    ) : (
                        <TextInput
                            value={titleState}
                            onChangeText={setTitleState}
                            className="w-full rounded-md border border-gray-300 bg-white px-2 py-1"
                        />
                    )}
                </View>
            )}

            {type === FeedType.CLIENT_REQUEST && (
                <View className="w-3/5">
                    <Text variant={TextVariantTypes.NEUTRAL_12}>
                        {t('ClientRequest.feed.executive')}
                    </Text>
                    {assigneeOwner ? (
                        <View className="flex-row items-center gap-2">
                            {assigneeOwner.picture && (
                                <MemberAvatar medium picture={assigneeOwner.picture} />
                            )}
                            <Text variant={TextVariantTypes.DEFAULT_14}>
                                {assigneeOwner.name}
                            </Text>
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
                    <View className="h-[1px] my-2 w-full bg-gray-300" />
                    <View className="flex-row justify-between">
                        <Pressable
                            className="flex-1 mr-2"
                            onPress={() => setShowAssigneeModal(true)}
                        >
                            <Text variant={TextVariantTypes.NEUTRAL_12}>
                                {t('Tasks.feed.taskExecutive')}
                            </Text>
                            {assigneeState ? (
                                <View className="flex-row items-center gap-2 py-2">
                                    {assigneeState.picture && (
                                        <MemberAvatar picture={assigneeState.picture} />
                                    )}
                                    <Text variant={TextVariantTypes.DEFAULT_14}>
                                        {assigneeState.name}
                                    </Text>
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
                            <Text variant={TextVariantTypes.NEUTRAL_12}>
                                {t('Tasks.feed.dueDate')}
                            </Text>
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

                    <Pressable
                        className="flex-row items-center justify-between py-2"
                        onPress={() => setShowStateModal(true)}
                    >
                        <Text variant={TextVariantTypes.NEUTRAL_12}>
                            {t('Tasks.state.label')}
                        </Text>
                        {state && <TaskStatusBadge status={state} />}
                    </Pressable>
                </>
            )}

            {type !== FeedType.FILE && (
                <>
                    <Text variant={TextVariantTypes.NEUTRAL_12}>
                        {t('Feed.descriptionLabel')}
                    </Text>
                    {!editMode ? (
                        <Pressable
                            className="flex-row items-center justify-between"
                            onPress={() => setIsDescriptionOpen(!isDescriptionOpen)}
                        >
                            <Text className="flex-1" variant={TextVariantTypes.DEFAULT_14}>
                                {shouldTrimText(descriptionState || '') && !isDescriptionOpen
                                    ? trimText(descriptionState || '')
                                    : descriptionState}
                            </Text>
                            {shouldTrimText(descriptionState || '') && (
                                <Animated.View style={rotationStyle}>
                                    <BackArrow
                                        fill={colors.mainAccent}
                                        width={16}
                                        height={15}
                                    />
                                </Animated.View>
                            )}
                        </Pressable>
                    ) : (
                        <TextInput
                            value={descriptionState}
                            onChangeText={setDescriptionState}
                            multiline
                            className="w-full rounded-md border border-gray-300 bg-white px-2 py-1"
                        />
                    )}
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
                <PhotoSection openGallery={openGallery} files={images} />
            )}
            {!!tags?.length && <TagsFeedView tags={sortedTags} />}
            {!!files.length && <FilesView files={files} />}

            {type === FeedType.TASK && !editMode && (
                <Pressable
                    className="mt-2 flex-row items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2"
                    onPress={() => setEditMode(true)}
                >
                    <Text variant={TextVariantTypes.DEFAULT_12}>
                        {t('Projects.edit')}
                    </Text>
                    <EditSquareIcon width={12} height={12} />
                </Pressable>
            )}
            {type === FeedType.TASK && editMode && (
                <Pressable
                    onPress={saveProjectDetails}
                    className="mt-2  items-center justify-center rounded-md bg-mainAccent px-4"
                >
                    <Text variant={TextVariantTypes.WHITE_12}>
                        {t('Projects.save')}
                    </Text>
                </Pressable>
            )}

            {type !== FeedType.FILE && (
                <Pressable
                    onPress={() => setOverviewOpen(true)}
                    className="mt-2 flex-row items-center justify-center rounded-[8px] bg-mainAccent px-2 py-1 gap-1"
                >
                    <Text variant={TextVariantTypes.WHITE_12}>
                        {t(
                            sortedComments.length > 0
                                ? 'Feed.showMoreComments'
                                : 'Feed.showMore',
                            {
                                val: sortedComments.length,
                            },
                        )}
                    </Text>
                    <AddProjectIcon width={12} height={12} />
                </Pressable>
            )}
        </View>
    )
}, [
    editMode,
    titleState,
    descriptionState,
    project,
    assigneeState,
    dueDateState,
    stateState,
    isExpired,
    isCompanyExpired,
    isDescriptionOpen,
    images,
    tags,
    files,
    sortedComments,
])
  const truncatedName = useTruncateName(creator?.name ?? '', 20)
  console.log('overviewOpen', overviewOpen)
  return (
    <View className="mb-5">
        {/* Header */}
        <Pressable onPress={() => setOverviewOpen(true)}>
            {showCreatedAt && (
                <Text variant={TextVariantTypes.BOLD_16} className="mb-2">
                    {formatDateWithFullDay(date, i18n.language)}
                </Text>
            )}
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex flex-row items-center gap-1">
                <MemberAvatar picture={creatorPicture ?? ''} medium />
                <Text variant={TextVariantTypes.DEFAULT_14}>
                    <Trans
                        i18nKey={`Feed.title.${type}`}
                        components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
                        values={{
                            name: truncatedName,
                            amount: uploadedFiles?.length ?? 0,
                        }}
                    />
                </Text>
                </View>
                <Text variant={TextVariantTypes.NEUTRAL_14}>
                    {formatDateHoursAndMinutes(date, i18n.language)}
                </Text>
            </View>
        </Pressable>

        {/* Feed wrapper */}
        <View className="flex-row w-full">
            <View
                className="ml-[13px] w-[3px]"
                style={{ backgroundColor: colors.mainAccent }}
            />
            <View className="flex-1 pl-4 relative">
                {loading && (
                    <View className="absolute inset-0 z-40 items-center justify-center rounded-lg bg-black/10">
                        <Spinner status="warning" size="giant" />
                    </View>
                )}
                {feedContent}
            </View>
        </View>

        {/* Comments */}
        {showComments &&
            !isExpired &&
            !isCompanyExpired &&
            type !== FeedType.FILE && (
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

        {/* Gallery */}
        {isGalleryOpen && (
            <GalleryView
                isOpen={isGalleryOpen}
                closeGallery={closeGallery}
                initialIndex={initialGalleryItemIndex}
            />
        )}

        {/* Modals */}
        {type === FeedType.TASK && (
            <>
                <CalendarPicker
                    nonWorkingDays={[]}
                    visible={showCalendar}
                    singleDaySelection
                    selectedDates={dueDateState ? [dueDateState] : []}
                    onApply={(days) => {
                        setDueDateState(days[0])
                        setShowCalendar(false)
                    }}
                    onClear={() => {
                        setDueDateState(undefined)
                        setShowCalendar(false)
                    }}
                    onCancel={() => setShowCalendar(false)}
                />
                <TaskStateModal
                    state={stateState!}
                    confirm={(s) => {
                        setStateState(s)
                        setShowStateModal(false)
                    }}
                    open={showStateModal}
                    close={() => setShowStateModal(false)}
                />
                {showAssigneeModal && (
                                         <AssigneePickerModal
                         assigneeIdSelected={assigneeState?.id}
                         isModalOpen={showAssigneeModal}
                         setIsModalOpen={setShowAssigneeModal}
                         setAssignee={(user) => {
                           if (Array.isArray(user)) {
                             setAssigneeState(user[0])
                           } else {
                             setAssigneeState(user)
                           }
                         }}
                         projectId={project.id}
                     />
                )}
            </>
        )}

        {overviewOpen && (
            <FeedOverview
                isOpen={overviewOpen}
                setOpen={setOverviewOpen}
                {...props}
                title={titleState}
                description={descriptionState}
                assignee={assigneeState}
                state={stateState}
                dueDate={
                    dueDateState ? new Date(dueDateState).toISOString() : undefined
                }
                tags={sortedTags}
                comments={sortedComments}
            />
        )}
    </View>
)
}

export default Feed
