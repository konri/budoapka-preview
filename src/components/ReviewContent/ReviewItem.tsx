import { useMutation } from '@apollo/client'
import BackArrow from '@assets/icons/backArrow.svg'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import PrimaryButton from '@components/Button/Button'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import {
  formatDate,
  formatDateHoursAndMinutes,
  formatDateWithFullDay,
} from '@components/Filters/DateRangeSelector'
import CommentsView from '@components/OverviewScreen/CommentsView'
import { FeedType } from '@components/OverviewScreen/Feed'
import GalleryView from '@components/OverviewScreen/GalleryView'
import { CheckBox } from '@components/RegisterScreen/Checkbox'
import Rating from '@components/shared/Rating'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Image, Pressable, TextInput, View } from 'react-native'
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import Toast from 'react-native-toast-message'
import { UploadedFileDto } from '@/apollo/shared/model'
import { sortByDate } from '@/services/dateSort'
import { shouldTrimText, trimText } from '@/services/feed/trimText'

import { PhotoSection } from '@/services/renderFeedPhotos'

import { useTruncateName } from '@/services/useTruncateName'
import { UPDATE_REVIEW } from '@/apollo/queries/reviews.schema'

interface ReviewItemProps {
  id: string
  project: any
  creator: any
  uploadedFiles: any[]
  comments: any[]
  rating: number
  comment: string
  createdAt: string
  incognito: boolean
  editModeAllowed?: boolean
  isCompanyExpired?: boolean
  isExpired?: boolean
}

interface Props extends ReviewItemProps {
  refetch: () => void
}

const ReviewItem = ({
  id,
  project,
  creator,
  rating,
  comment,
  incognito,
  uploadedFiles,
  comments,
  createdAt,
  isCompanyExpired,
  isExpired,
  editModeAllowed,
  refetch,
}: Props) => {
  const { t } = useTranslation()
  const router = useRouter()

  const date = new Date(createdAt)
  const sortedComments = comments && comments.length ? [...comments] : []

  sortedComments.sort((itemA, itemB) =>
    sortByDate(itemA.createdAt, itemB.createdAt),
  )

  const creatorPicture = creator.picture

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore(
    (state) => state.clearStore,
  )

  const [ratingState, setRatingState] = useState(rating)
  const [commentState, setCommentState] = useState(comment)
  const [incognitoState, setIncognitoState] = useState(incognito)

  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)
  const [images, setImages] = useState<UploadedFileDto[]>([])
  const [showCamera, setShowCamera] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false)

  // task update
  const [updateReviewRequest] = useMutation(UPDATE_REVIEW)

  const [editMode, setEditMode] = useState<boolean>(false)
  const initialRender = useRef(true)
  const [loading, setLoading] = useState(false)

  const updateReview = () => {
    setLoading(true)
    updateReviewRequest({
      variables: {
        id,
        rating: ratingState,
        comment: commentState,
        incognito: incognitoState,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Tasks.updateSuccess', { title: comment.slice(0, 20) }),
          position: 'bottom',
        })
        refetch()
      })
      .catch((error) => {
        console.error('update Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('Tasks.updateError', { title: comment.slice(0, 20) }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!initialRender.current) {
      updateReview()
    }
    initialRender.current = false
  }, [ratingState, commentState, incognitoState])

  const saveProjectDetails = () => {
    updateReview()
    setEditMode(false)
  }

  useEffect(() => {
    const parsedFiles: UploadedFileDto[] = []
    const parsedImages: UploadedFileDto[] = []

    uploadedFiles?.forEach((file) => {
      if (file.fileName?.slice(-3) === 'pdf') {
        parsedFiles.push(file)
      } else {
        parsedImages.push(file)
      }
    })

    setImages(parsedImages)
  }, [uploadedFiles])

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

  const rotation = useSharedValue(270)

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }))

  useEffect(() => {
    if (isDescriptionOpen) {
      rotation.value = withTiming(90)
    } else {
      rotation.value = withTiming(270)
    }
  }, [isDescriptionOpen])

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
            <Text variant={TextVariantTypes.DEFAULT_16}>
              {comment.slice(0, 20)}
            </Text>

            <View className="flex-row justify-between">
              <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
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
      )
    }
    return (
      <View className="flex flex-col justify-between p-4 lg:flex-row">
        <View className="lg:w-[48%]">
          <View className="flex justify-between ">
            <View className="flex-row justify-between">
              <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
            </View>
            <View className="mt-4 flex flex-col">
              <Text variant={TextVariantTypes.NEUTRAL_14}>
                {t('Review.item.descriptionLabel')}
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
                    {shouldTrimText(commentState || '') && !isDescriptionOpen
                      ? trimText(commentState || '')
                      : commentState}
                  </Text>
                  {shouldTrimText(commentState || '') && (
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
                  value={commentState}
                  onChangeText={setCommentState}
                  multiline
                  className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
                />
              )}
              <View className="border-0.5 mt-2 w-full border-inactive" />
            </View>

            <Rating
              selected={ratingState}
              onSelect={(rating) => {
                if (editMode) {
                  setRatingState(rating)
                }
              }}
            />
            <Pressable
              className="mb-4 flex-row items-center"
              onPress={() => editMode && setIncognitoState(!incognitoState)}
            >
              <CheckBox checked={incognitoState} />
              <Text variant={TextVariantTypes.INPUT_LABEL_14} className="px-3">
                {t('Review.item.incognitoLabel')}
              </Text>
            </Pressable>
          </View>

          <View className="border-0.5 my-2 w-full border-inactive" />

          {!!images.length && (
            <View className="my-3">
              <PhotoSection openGallery={openGallery} files={images} />
            </View>
          )}

          {editModeAllowed && (
            <Pressable
              className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4"
              onPress={() => setEditMode(true)}
            >
              <Text variant={TextVariantTypes.DEFAULT_14}>
                {t('Projects.edit')}
              </Text>
              <EditSquareIcon width={16} height={16} fill={Colors.mainAccent} />
            </Pressable>
          )}
        </View>
        <View className="lg:w-[48%]">
          <CommentsView
            type={FeedType.REVIEW}
            comments={sortedComments}
            project={project.name}
            feedTitle=""
            feedId={id}
            refetchFeeds={refetch}
            setIsCameraOpen={setShowCamera}
            commentText={commentText}
            setCommentText={setCommentText}
            isAddCommentModalOpen={isAddCommentModalOpen}
            setIsAddCommentModalOpen={setIsAddCommentModalOpen}
          />
        </View>
      </View>
    )
  }, [
    editMode,
    project.name,
    project.color,
    isExpired,
    ratingState,
    commentState,
    incognitoState,
    isCompanyExpired,
    onExpiredFeedClick,
    t,
    formatDate,
    isDescriptionOpen,
    setIsDescriptionOpen,
    shouldTrimText,
    trimText,
    rotationStyle,
    images,
    openGallery,
    saveProjectDetails,
    sortedComments,
    refetch,
  ])
  const truncatedName = useTruncateName(creator.name, 12)
  return (
    <View className="">
      <Text variant={TextVariantTypes.BOLD_16} className="mb-2">
        {formatDateWithFullDay(date, i18n.language)}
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
            i18nKey="Review.item.title"
            components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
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
          className="ml-[13px] h-full w-[3px] flex-shrink-0"
          style={{ backgroundColor: colors.mainAccent }}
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

      {isGalleryOpen && (
        <GalleryView
          isOpen={isGalleryOpen}
          closeGallery={closeGallery}
          initialIndex={initialGalleryItemIndex}
        />
      )}
    </View>
  )
}

export default ReviewItem
