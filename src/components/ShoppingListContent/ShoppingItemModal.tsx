import { useMutation } from '@apollo/client'
import EditSquareIcon from '@assets/icons/edit_square.svg'
import PurchaseIcon from '@assets/icons/purchaseIcon.webp'
import TrashIcon from '@assets/icons/redTrashIcon.svg'
import PrimaryButton from '@components/Button/Button'
import { formatDate, formatDateHoursAndMinutes, formatDateWithFullDay } from "@components/Filters/DateRangeSelector";
import CommentsView from '@components/OverviewScreen/CommentsView'
import { FeedType } from '@components/OverviewScreen/Feed'
import GalleryView from '@components/OverviewScreen/GalleryView'
import TagsFeedView from '@components/OverviewScreen/TagsFeedView'
import { CheckBox } from '@components/RegisterScreen/Checkbox'
import ImagePicker from '@components/RegisterScreen/ImagePicker'
import HeaderNav from '@components/shared/HeaderNav'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { RefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, KeyboardAvoidingView, Linking, Modal, Platform, Pressable, SafeAreaView, ScrollView, TextInput, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Animated, { LinearTransition } from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import {
  MAKE_SHOPPING_ITEM_PURCHASED,
  REMOVE_SHOPPING_ITEM,
  ShoppingItemDTO,
  UPDATE_SHOPPING_ITEM,
} from '@/apollo/queries/shoppingList.schema'
import { sortByDate, sortComments } from "@/services/dateSort";
import { isValidUrl } from '@/services/file'
import { useTruncateName } from '@/services/useTruncateName'
import ArrowRightIcon from "@assets/icons/arrowRight.svg";
import CloseIcon from "@assets/icons/closeIcon.svg";
import MemberAvatar from "@components/CreateProject/MemberAvatar";
import CalendarPicker from "@components/Calendar/Calendar";
import TaskStateModal from "@components/TaskContent/TaskStateModal";
import { TaskState } from "@config/model/taskState";
import AssigneePickerModal from "@components/TaskContent/AssigneePickerModal";
import { UserRole } from "@config/model/userRole";
import { useUserStore } from "@store/user";
import ShoppingItemInnerModal from './ShoppingItemInnerModal'

interface Props extends ShoppingItemDTO {
  editModeAllowed: boolean
  addComments?: boolean
  refetch: () => void
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

const ShoppingItemModal = ({
  id,
  user: creator,
  project,
  name,
  price,
  quantity,
  link,
  description,
  promotion,
  isPurchased,
  tags,
  thumbnailUrl,
  thumbnailFile,
  comments,
  isExpired,
  isCompanyExpired,
  createdAt,
  editModeAllowed,
  isOpen,
                             addComments= true,
  setIsOpen,
  refetch,
}: Props) => {
  const { t } = useTranslation()
  const router = useRouter()

  const date = new Date(createdAt)
  const role = useUserStore((state) => state.role)

  const creatorPicture = creator.picture
  console.log('creatorPicture', creatorPicture)

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)

  const [showCamera, setShowCamera] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false)

  const [nameState, setNameState] = useState(name)
  const [priceState, setPriceState] = useState<string>(`${price}`)
  const [quantityState, setQuantityState] = useState(`${quantity}`)
  const [linkState, setLinkState] = useState(link)
  const [descriptionState, setDescriptionState] = useState(description)
  const [promotionState, setPromotionState] = useState(promotion)
  const [isPurchasedState, setIsPurchasedState] = useState(isPurchased)
  const [tagsState, setTagsState] = useState(tags)
  const [updated, setUpdated] = useState(false)
  const [thumbnailUrlState, setThumbnailUrlState] = useState(thumbnailUrl)
  const [thumbnailFileState, setThumbnailFileState] = useState<string | null>(
    thumbnailFile?.id || null
  )
  const [sortedComments, setSortedComments] = useState(sortComments(comments || []))

  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)

  // task update
  const [updateShoppinItem] = useMutation(UPDATE_SHOPPING_ITEM)
  const [makePurchasedRequest] = useMutation(MAKE_SHOPPING_ITEM_PURCHASED)
  const [removeShoppingItem] = useMutation(REMOVE_SHOPPING_ITEM)

  const [editMode, setEditMode] = useState<boolean>(false)
  const [loading, setLoading] = useState(false)

  const updateReview = () => {
    setLoading(true)
    updateShoppinItem({
      variables: {
        id,
        name: nameState,
        price: parseFloat(priceState || '0'),
        quantity: parseInt(quantityState || '0', 10),
        link: linkState,
        description: descriptionState,
        promotion: promotionState,
        isPurchased: isPurchasedState,
        tags: tagsState.map((tag) => tag.id),
        thumbnailUrl: thumbnailUrlState,
        thumbnailFileId: setThumbnailFileState,
      },
    })
      .then(() => {
        setUpdated(true)
        Toast.show({
          type: 'success',
          text1: t('ShoppingList.item.edit.success', { name }),
          position: 'bottom',
        })
      })
      .catch((error) => {
        console.error('update Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('ShoppingList.item.edit.error', { name }),
          position: 'bottom',
        })
      })

      .finally(() => setLoading(false))
  }

  const onRemoveItem = () => {
    setLoading(true)
    removeShoppingItem({
      variables: {
        id,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('ShoppingList.item.remove.success', { name }),
          position: 'bottom',
        })
        refetch()
      })
      .catch((error) => {
        console.error('remove Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('ShoppingList.item.remove.error', { name }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    setNameState(name)
    setPriceState(`${price}`)
    setQuantityState(`${quantity}`)
    setLinkState(link)
    setDescriptionState(description)
    setPromotionState(promotion)
    setIsPurchasedState(isPurchased)
    setTagsState(tags)
    setThumbnailUrlState(thumbnailUrl || '')
    setThumbnailFileState(thumbnailFile?.id || null)
  }, [
    name,
    price,
    quantity,
    link,
    description,
    promotion,
    isPurchased,
    tags,
    thumbnailUrl,
    thumbnailFile,
  ])

  const makePurchased = () => {
    setLoading(true)
    makePurchasedRequest({
      variables: {
        id,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('ShoppingList.item.makePurchased.success', { name }),
          position: 'bottom',
        })
        setIsPurchasedState(true)
      })
      .catch((error) => {
        console.error('makePurchased Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('ShoppingList.item.makePurchased.error', { name }),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }

  const scrollingRef = useRef<ScrollView>(null)
  const keyboardAwareRef = useRef<KeyboardAwareScrollView>(null)
  const saveProjectDetails = () => {
    updateReview()
    setEditMode(false)
  }

  const onEdit = () => {
    if (editMode) {
      saveProjectDetails()
    } else {
      setEditMode(true)
    }
  }

  const closeModal = () => {
    setIsOpen(false)
    if (updated) {
      refetch()
    }
    clearUploadedFilesStore()
    setEditMode(false)
    setLoading(false)
  }

  const openGallery = useCallback(
    (index: number) => {
      const files = []
      if (thumbnailUrlState && thumbnailUrlState.length > 0 && isValidUrl(thumbnailUrlState)) {
        files.push({
          name: `${name}.jpg` || 'thumbnail.jpg',
          uri: thumbnailUrlState,
        })
      }

      if (thumbnailFileState && thumbnailFile?.fileName && thumbnailFile?.filePath) {
        files.push({
          name: thumbnailFile.fileName,
          uri: thumbnailFile.filePath,
        })
      }

      addFiles(files || [])
      setInitialGalleryItemIndex(index)
      setIsGalleryOpen(true)
    },
    [thumbnailUrlState, name, thumbnailFileState]
  )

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

  const linkPreview = useMemo(() => {
    if (isValidUrl(linkState)) {
      const domain = new URL(linkState).hostname.replace('www.', '')

      return (
        <Pressable onPress={() => Linking.openURL(linkState)}>
          <Text variant={TextVariantTypes.DEFAULT_16} style={{ color: 'blue' }}>
            {domain}
          </Text>
        </Pressable>
      )
    }

    return <Text variant={TextVariantTypes.DEFAULT_16}>{linkState}</Text>
  }, [linkState])

  const previewImage = useMemo(() => {
    if (editMode) {
      return (
        <View className="flex flex-col">
          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.image')}</Text>
          <TextInput
            value={thumbnailUrlState}
            onChangeText={setThumbnailUrlState}
            className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
          />
          <View className="border-0.5 my-2 w-full border-inactive" />
          <ImagePicker
            logoId={thumbnailFileState}
            imagePreview={thumbnailFile?.filePreview}
            setLogoId={setThumbnailFileState}
            showLabel={false}
          />
        </View>
      )
    }
    if (thumbnailUrlState && thumbnailUrlState.length > 0 && isValidUrl(thumbnailUrlState)) {
      return (
        <Pressable onPress={() => openGallery(0)}>
          <View className="h-[300px] items-center justify-center">
            <Image
              source={{ uri: thumbnailUrlState }}
              style={{
                resizeMode: 'contain',
                maxHeight: 300,
              }}
              className="flex-1 w-full rounded-[8px]"
            />
          </View>
        </Pressable>
      )
    }

    if (thumbnailFileState && thumbnailFile?.filePreview) {
      return (
        <Pressable onPress={() => openGallery(0)}>
          <View className="h-[300px] items-center justify-center">
            <Image
              source={{ uri: thumbnailFile?.filePreview }}
              style={{
                resizeMode: 'contain',
                maxHeight: 300,
              }}
              className="flex-1 w-full rounded-[8px]"
            />
          </View>
        </Pressable>
      )
    }

    return (
      <View className="h-[300px] items-center justify-center">
        <Image
          source={require('@assets/img/noPicture.webp')}
          style={{
            resizeMode: 'contain',
            maxWidth: 200,
            maxHeight: 200,
          }}
        />
      </View>
    )
  }, [thumbnailUrlState, thumbnailFileState, thumbnailFile, editMode])

  const feedContent = useMemo(() => {
    if (isExpired || isCompanyExpired) {
      return (
        <View className="p-4">
          <View className="flex justify-between ">
            <Text variant={TextVariantTypes.DEFAULT_16}>{name}</Text>

            <View className="flex-row justify-between">
              <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
              {/* <View
                className="h-16px w-16px rounded-[8px]"
                style={{ backgroundColor: project.color }}
              /> */}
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
      <View className="flex flex-col justify-between p-4 lg:flex-row">
        <View className="flex w-full justify-between">
          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.name')}</Text>
          {!editMode && <Text variant={TextVariantTypes.DEFAULT_16}>{nameState}</Text>}
          {editMode && (
            <TextInput
              value={nameState}
              onChangeText={setNameState}
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
            />
          )}
          <View className="border-0.5 my-2 w-full border-inactive" />
          <View className="flex-row justify-between">
            <Text variant={TextVariantTypes.DEFAULT_14}>{project.name}</Text>
            {/* <View
              className="h-16px w-16px rounded-[8px]"
              style={{ backgroundColor: project.color }}
            /> */}
          </View>
          <View className="border-0.5 my-2 w-full border-inactive" />
          {previewImage}

          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.price')}</Text>
          {!editMode && <Text variant={TextVariantTypes.DEFAULT_16}>{priceState}</Text>}
          {editMode && (
            <TextInput
              value={priceState}
              onChangeText={setPriceState}
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
              keyboardType="numeric"
            />
          )}

          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.quantity')}</Text>
          {!editMode && <Text variant={TextVariantTypes.DEFAULT_16}>{quantityState}</Text>}
          {editMode && (
            <TextInput
              value={quantityState}
              onChangeText={setQuantityState}
              keyboardType="numeric"
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px"
            />
          )}

          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.link')}</Text>
          {!editMode && linkPreview}
          {editMode && (
            <TextInput
              value={linkState}
              onChangeText={setLinkState}
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px"
            />
          )}

          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.description')}</Text>
          {!editMode && <Text variant={TextVariantTypes.DEFAULT_16}>{descriptionState}</Text>}
          {editMode && (
            <TextInput
              value={descriptionState}
              onChangeText={setDescriptionState}
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
            />
          )}

          <Text variant={TextVariantTypes.NEUTRAL_14}>{t('ShoppingList.item.promotion')}</Text>
          {!editMode && <Text variant={TextVariantTypes.DEFAULT_16}>{promotionState}</Text>}
          {editMode && (
            <TextInput
              value={promotionState}
              onChangeText={setPromotionState}
              className="h-40px w-full rounded-[8px] border border-lightNeutral bg-white px-10px "
            />
          )}

          {!!tagsState?.length && <TagsFeedView tags={tagsState} />}

          <View className="mt-4 flex flex-col">
            <Pressable
              className="mb-4 flex-row items-center"
              onPress={() => editMode && setIsPurchasedState(!isPurchasedState)}>
              <CheckBox checked={isPurchasedState} />
              <Text variant={TextVariantTypes.INPUT_LABEL_14} className="px-3">
                {t('ShoppingList.item.purchased')}
              </Text>
            </Pressable>
          </View>

          <View className="border-0.5 my-2 w-full border-inactive" />

          {editModeAllowed && (
            <>
              <Pressable
                className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4 "
                onPress={onEdit}>
                <Text variant={TextVariantTypes.DEFAULT_14}>
                  {t(editMode ? 'Projects.save' : 'Projects.edit')}
                </Text>
                <EditSquareIcon width={16} height={16} />
              </Pressable>
              <Pressable
                className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4 "
                onPress={onRemoveItem}>
                <Text variant={TextVariantTypes.DEFAULT_14}>{t('Projects.remove')}</Text>
                <TrashIcon width={16} height={16} />
              </Pressable>
            </>
          )}

          {!editModeAllowed && role === UserRole.CLIENT && !isPurchasedState && (
            <Pressable
              className="mb-2 mt-2 h-40px w-full flex-row items-center justify-between rounded-[8px] border border-lightNeutral bg-white px-4 "
              onPress={makePurchased}>
              <Text variant={TextVariantTypes.DEFAULT_14}>
                {t('ShoppingList.item.makeItPurchased')}
              </Text>
              <Image
                className="h-[24px] w-[24px]"
                source={PurchaseIcon}
                style={{
                  maxHeight: 24,
                  maxWidth: 24,
                }}
              />
            </Pressable>
          )}
        </View>
      </View>
    )
  }, [
    editMode,
    project.name,
    project.color,
    isExpired,
    isCompanyExpired,
    onExpiredFeedClick,
    nameState,
    priceState,
    quantityState,
    linkState,
    descriptionState,
    promotionState,
    isPurchasedState,
    tagsState,
    thumbnailUrlState,
    thumbnailFileState,
    linkPreview,
    previewImage,
    t,
    formatDate,
    isDescriptionOpen,
    setIsDescriptionOpen,
    openGallery,
    saveProjectDetails,
    sortedComments,
    refetch,
  ])
  const truncatedName = useTruncateName(creator.name || t('Projects.unknownUser'), 12)
  return (
    <Modal animationType="slide" transparent visible={isOpen && !showCamera}>
      <View className="flex-1 bg-mainBg">
      <SafeAreaView className="flex-1 bg-mainBg">
        <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 20}
    >
      {loading && (
        <View className="flex-1 w-full items-center justify-center">
          <Spinner status="warning" />
        </View>
      )}
      <KeyboardAwareScrollView
        ref={keyboardAwareRef}
        extraHeight={-200} 
        extraScrollHeight={-300}
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}>
        <View className="lg:m-5 h-auto rounded-[8px] border border-inactive bg-mainBg px-2 lg:px-[24px] py-3 mx-2 w-[90%]">
          <View className="mb-4 h-[48px] flex-row items-center justify-between border-b border-mainAccent px-5 pb-3">
            <View className="flex flex-row items-center gap-1">
              <Text variant={TextVariantTypes.BOLD_16}>{project.name}</Text>
              <ArrowRightIcon width={12} height={12} fill="#EB590D" />
              <Text variant={TextVariantTypes.DEFAULT_16}>{t('Journal.overview')}</Text>
            </View>
            <Pressable onPress={closeModal} className="h-10 w-10 items-start justify-center">
              <CloseIcon />
            </Pressable>
          </View>
          <View className="flex flex-col lg:flex-row justify-between px-2">
            <View className="w-full lg:w-[48%]">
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
                  {t('ShoppingList.item.title', {
                    name: truncatedName,
                  })}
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
            <View className="w-full lg:w-[48%]">
              {!isExpired && !isCompanyExpired && (
                <CommentsView
                  type={FeedType.SHOPPING_ITEM}
                  addComments={addComments}
                  comments={sortedComments}
                  project={project}
                  feedTitle={""}
                  feedId={id}
                  refetchFeeds={() => {
                    setUpdated(true)
                  }}
                  onAddComment={(comment) => {
                    setSortedComments(sortComments([comment, ...sortedComments]))}
                  }
                  scrollingRef={scrollingRef as RefObject<ScrollView>}
                  setIsCameraOpen={(isOpen) => setShowCamera?.(!isOpen)}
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
        </View> 
      </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
      </SafeAreaView>
      </View>
    </Modal>
  )
}

export default ShoppingItemModal
