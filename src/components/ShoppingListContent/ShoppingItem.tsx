import { useMutation } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import PrimaryButton from '@components/Button/Button'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { formatDate, formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import GalleryView from '@components/OverviewScreen/GalleryView'
import TagsFeedView from '@components/OverviewScreen/TagsFeedView'
import { CheckBox } from '@components/RegisterScreen/Checkbox'
import ShoppingItemModal from '@components/ShoppingListContent/ShoppingItemModal'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import * as Clipboard from 'expo-clipboard'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Linking, Pressable, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import { MAKE_SHOPPING_ITEM_PURCHASED, ShoppingItemDTO } from '@/apollo/queries/shoppingList.schema'
import CopyIcon from '@/assets/icons/copy.svg'
import ShareIcon from '@/assets/icons/share.svg'
import { sortByDate } from '@/services/dateSort'
import { isValidUrl } from '@/services/file'
import { useTruncateName } from '@/services/useTruncateName'

interface Props extends ShoppingItemDTO {
  editModeAllowed: boolean
  addComments?: boolean
  refetch: () => void
  lp: number
}

const ShoppingItem = ({
                        id,
                        lp,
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
                        addComments = true,
                        refetch,
                      }: Props) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [makePurchasedRequest] = useMutation(MAKE_SHOPPING_ITEM_PURCHASED)
  const role = useUserStore((state) => state.role)
  const sortedComments = comments && comments.length ? [...comments] : []
  const [isPurchasedState, setIsPurchasedState] = useState(isPurchased)
  const [loading, setLoading] = useState(false)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  sortedComments.sort((itemA, itemB) => sortByDate(itemA.createdAt, itemB.createdAt))

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)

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

  const onOpenDetails = useCallback(() => {
    setIsDetailsOpen(true)
  }, [setIsDetailsOpen])

  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)

  const openGallery = useCallback(
      (index: number) => {
        const files = []
        if (thumbnailUrl && thumbnailUrl.length > 0 && isValidUrl(thumbnailUrl)) {
          files.push({
            name: `${name}.jpg` || 'thumbnail.jpg',
            uri: thumbnailUrl,
          })
        }

        if (thumbnailFile && thumbnailFile?.fileName && thumbnailFile?.filePath) {
          files.push({
            name: thumbnailFile.fileName,
            uri: thumbnailFile.filePath,
          })
        }

        addFiles(files || [])
        setInitialGalleryItemIndex(index)
        setIsGalleryOpen(true)
      },
      [thumbnailUrl, name, thumbnailFile]
  )
  const makeClipboard = () => {
    if (promotion) {
      Clipboard.setString(promotion || '')
      Toast.show({
        type: 'success',
        text1: t('ShoppingList.item.copyPromotion.success'),
        position: 'bottom',
      })
    } else {
      Toast.show({
        type: 'error',
        text1: t('ShoppingList.item.copyPromotion.error'),
        position: 'bottom',
      })
    }
  }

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
    if (isValidUrl(link)) {
      const domain = new URL(link).hostname.replace('www.', '')

      return (
          <Pressable onPress={() => Linking.openURL(link)}>
            <Text variant={TextVariantTypes.BOLD_10} className="uppercase text-gray-800">
              {domain}
            </Text>
          </Pressable>
      )
    }

    return <Text variant={TextVariantTypes.DEFAULT_14}>{link}</Text>
  }, [link])

  const previewImage = useMemo(() => {
    if (thumbnailUrl && thumbnailUrl.length > 0 && isValidUrl(thumbnailUrl)) {
      return (
          <Pressable onPress={() => openGallery(0)}>
            <View className="h-[150px] w-full items-center justify-center lg:h-[60px]">
              <Image
                  source={{ uri: thumbnailUrl }}
                  style={{
                    resizeMode: 'contain',
                  }}
                  className="!h-full !w-full rounded-[8px]"
              />
            </View>
          </Pressable>
      )
    }

    if (thumbnailFile && thumbnailFile?.filePreview) {
      return (
          <Pressable onPress={() => openGallery(0)}>
            <View className="h-[150px] w-full items-center justify-center lg:h-[50px] lg:max-w-[200px]">
              <Image
                  source={{ uri: thumbnailFile?.filePreview }}
                  className="!h-full !w-full rounded-[8px]"
              />
            </View>
          </Pressable>
      )
    }

    return (
        <View className="h-[150px] w-full items-center justify-center lg:h-[70px] lg:w-[120px]">
          <Image
              source={require('@assets/img/noPicture.webp')}
              style={{
                resizeMode: 'contain',
              }}
              className="!h-full !w-full rounded-[8px]"
          />
        </View>
    )
  }, [thumbnailUrl, thumbnailFile, thumbnailFile])

  const descriptionTruncated = useTruncateName(description, 50)
  const nameTruncated = useTruncateName(name, 10)
  const feedContent = useMemo(() => {
    if (isExpired || isCompanyExpired) {
      return (
          <View className="flex flex-col p-4 lg:flex-row lg:items-center lg:justify-between">
            <View className="flex justify-between ">
              <Text variant={TextVariantTypes.DEFAULT_14}>{name}</Text>
            </View>

            <View className="flex h-[200px] w-full lg:h-[75px] lg:w-[100px] ">
              <Image
                  source={require('@assets/img/noContent.webp')}
                  className="!h-full !w-full rounded-[8px]"
              />
            </View>

            <Text className="w-full text-center lg:w-[200px]" variant={TextVariantTypes.NEUTRAL_18}>
              {t(isCompanyExpired ? 'Feed.expiredCompany' : 'Feed.expired')}
            </Text>
            <View className="mt-2 w-full lg:w-[200px]">
              <PrimaryButton
                  className="text-center"
                  text={t(isCompanyExpired ? 'Feed.expiredCompanyButton' : 'Feed.expiredButton')}
                  onPress={onExpiredFeedClick}
              />
            </View>
          </View>
      )
    }

    return (
        <View className="w-full px-3 lg:px-0 ">
          <View className="flex flex-col lg:flex-row">
            <View className="hidden w-[50px]  items-center justify-center border-r border-[#DCDCDC] lg:flex lg:w-[5%]">
              <Text variant={TextVariantTypes.DEFAULT_14}>{lp}</Text>
            </View>
            <View className="mt-2 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:hidden lg:w-[150px] lg:items-center lg:border-r lg:w-[20%]">
              <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
                {t('ShoppingList.item.header.owner')}
              </Text>
              <View className="flex flex-row items-center justify-between lg:flex-col">
                <View className="flex  flex-row items-center lg:w-[150px] lg:justify-center">
                  <MemberAvatar medium picture={creator.picture} />
                  <Text variant={TextVariantTypes.BOLD_12} className="ml-2">
                    {creator.name}
                  </Text>
                </View>

                <Text variant={TextVariantTypes.NEUTRAL_10} className="uppercase">
                  {formatDateWithFullDay(new Date(createdAt), i18n.language)}
                </Text>
              </View>
            </View>
            <View className="flex w-full border-[#DCDCDC] lg:w-[200px]  lg:border-r lg:w-[30%]">
              <View className="flex flex-col items-center justify-center lg:flex-row lg:items-start gap-3">
                <View className="h-[150px] w-full justify-center lg:h-[68px] lg:w-[48%]">
                  {previewImage}
                </View>
                <View className="w-full flex-col gap-2 lg:h-[68px] lg:w-[48%] lg:gap-1">
                  <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
                    {t('ShoppingList.item.name')}
                  </Text>

                  <View className="flex flex-row items-center gap-3">
                    <Text variant={TextVariantTypes.BOLD_12}>{nameTruncated}</Text>
                    <View className="flex items-center rounded-[8px] bg-mainAccent px-1">
                      <Text variant={TextVariantTypes.BOLD_12} className="text-white">
                        {t(
                            parseInt(quantity) === 1
                                ? 'ShoppingList.item.piece'
                                : 'ShoppingList.item.pieces',
                            { amount: quantity }
                        )}
                      </Text>
                    </View>
                  </View>
                  <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
                    {t('ShoppingList.item.price')}
                  </Text>
                  <Text variant={TextVariantTypes.BOLD_12}>{price}</Text>
                  {link && (
                      <View className="flex w-max flex-row items-center justify-center gap-1 rounded-[8px] bg-gray-200 p-3 lg:h-auto lg:px-1 lg:py-0">
                        <ShareIcon width={16} height={16} />
                        {linkPreview}
                      </View>
                  )}
                </View>
              </View>
            </View>
            <View className="mt-2 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:border-r lg:px-2 lg:w-[15%]">
              <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
                {t('ShoppingList.item.header.description')}
              </Text>
              <Text variant={TextVariantTypes.DEFAULT_12}>{descriptionTruncated}</Text>
              {tags?.length && (
                  <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
                    {t('ShoppingList.item.header.tags')}
                  </Text>
              )}
              {tags?.length ? <TagsFeedView tags={tags} listView /> : <View />}
            </View>
            <View className="mt-2 hidden w-full items-center justify-center border-[#DCDCDC] lg:mt-0 lg:flex lg:w-[150px] lg:border-r lg:w-[20%]">
              <View className="flex w-full flex-row items-center justify-center lg:w-[150px]">
                <MemberAvatar medium picture={creator.picture} />
                <Text variant={TextVariantTypes.BOLD_12} className="ml-2">
                  {creator.name}
                </Text>
              </View>
              <Text variant={TextVariantTypes.NEUTRAL_10} className="uppercase">
                {formatDateWithFullDay(new Date(createdAt), i18n.language)}
              </Text>
            </View>
            <View className="mt-2 flex w-full flex-col justify-between border-[#DCDCDC] lg:mt-0 lg:w-[250px] lg:flex-row lg:items-center lg:w-[30%]">
              <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
                {t('ShoppingList.item.header.promo')}
              </Text>

              <View className="w-full lg:w-[48%] lg:items-center">
                <Text variant={TextVariantTypes.NEUTRAL_10} className="uppercase">
                  {t('ShoppingList.item.promotion')}
                </Text>
                {promotion ? (
                    <Pressable
                        onPress={makeClipboard}
                        className="flex w-max flex-row items-center justify-center rounded border border-dashed  border-mainAccent p-1">
                      <Text
                          variant={TextVariantTypes.DEFAULT_12}
                          className="uppercase !text-mainAccent">
                        {promotion}
                      </Text>
                      <CopyIcon width={16} height={16} />
                    </Pressable>
                ) : (
                    <Text variant={TextVariantTypes.DEFAULT_12} className="uppercase !text-mainAccent">
                      -
                    </Text>
                )}
              </View>
              <View className="w-full justify-center lg:w-[48%] lg:items-center lg:px-3">
                <Pressable
                    onPress={onOpenDetails}
                    className="mt-[5px] h-[30px] w-max flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 xl:px-2 ">
                  {sortedComments.length > 0 && (
                      <View className="absolute -right-3 -top-3 h-24px w-24px items-center justify-center rounded-[8px] bg-red">
                        <Text variant={TextVariantTypes.WHITE_14}>
                          {sortedComments.length > 99 ? 99 : sortedComments.length}
                        </Text>
                      </View>
                  )}
                  <Text variant={TextVariantTypes.WHITE_12}>
                    {t('ShoppingList.item.showDetails')}
                  </Text>
                  <AddProjectIcon />
                </Pressable>
                <View className="mb-4 mt-2 flex w-full flex-row items-center justify-center lg:mb-0 ">
                  {role === UserRole.CLIENT ? (
                      !isPurchasedState ? (
                          <Pressable
                              className={`flex w-full flex-row items-center justify-center ${!editModeAllowed ? 'opacity-100' : 'disabled opacity-25'}`}
                              onPress={makePurchased}>
                            {loading && (
                                <View className="absolute z-40 h-full w-100% items-center justify-center rounded-[8px] bg-a-gray">
                                  <Spinner status="warning" size="giant" />
                                </View>
                            )}
                            {!loading && (
                                <>
                                  <Text
                                      variant={TextVariantTypes.INPUT_LABEL_10}
                                      className="hidden px-3 lg:flex">
                                    {t('ShoppingList.item.makeItPurchased')}
                                  </Text>
                                  <Text
                                      variant={TextVariantTypes.DEFAULT_14}
                                      className="flex px-3 lg:hidden">
                                    {t('ShoppingList.item.makeItPurchased')}
                                  </Text>
                                </>
                            )}
                          </Pressable>
                      ) : (
                          <Text variant={TextVariantTypes.INPUT_LABEL_10} className="px-3">
                            {t('ShoppingList.item.purchased')}
                          </Text>
                      )
                  ) : !isPurchasedState ? (
                      <Text variant={TextVariantTypes.INPUT_LABEL_10} className="px-3">
                        {t('ShoppingList.item.notPurchased')}
                      </Text>
                  ) : (
                      <Text variant={TextVariantTypes.INPUT_LABEL_10} className="px-3">
                        {t('ShoppingList.item.purchased')}
                      </Text>
                  )}
                </View>
              </View>
            </View>
          </View>
        </View>
    )
  }, [
    project.name,
    project.color,
    isExpired,
    isCompanyExpired,
    onExpiredFeedClick,
    name,
    price,
    quantity,
    link,
    description,
    promotion,
    isPurchasedState,
    tags,
    thumbnailUrl,
    thumbnailFile,
    linkPreview,
    previewImage,
    editModeAllowed,
    t,
    formatDate,
    isDescriptionOpen,
    setIsDescriptionOpen,
    onOpenDetails,
    openGallery,
    sortedComments,
    refetch,
  ])
  return (
      <View className="">
        <View
            className={`border-1 ${lp === 1 ? 'rounded-tl-none rounded-tr-none' : ''}  mb-3 rounded-[8px] border-neutral bg-white ${!isPurchasedState ? 'opacity-100' : 'opacity-75'}`}>
          {feedContent}
        </View>

        {isGalleryOpen && (
            <GalleryView
                isOpen={isGalleryOpen}
                closeGallery={closeGallery}
                initialIndex={initialGalleryItemIndex}
            />
        )}
        {isDetailsOpen && (
            <ShoppingItemModal
                isOpen={isDetailsOpen}
                setIsOpen={(val) => setIsDetailsOpen(val)}
                id={id}
                user={creator}
                project={project}
                name={name}
                price={price}
                quantity={quantity}
                link={link}
                description={description}
                promotion={promotion}
                isPurchased={isPurchasedState}
                tags={tags}
                thumbnailUrl={thumbnailUrl}
                thumbnailFile={thumbnailFile}
                comments={sortedComments}
                createdAt={createdAt}
                editModeAllowed={editModeAllowed}
                addComments={addComments}
                refetch={refetch}
            />
        )}
      </View>
  )
}

export default ShoppingItem
