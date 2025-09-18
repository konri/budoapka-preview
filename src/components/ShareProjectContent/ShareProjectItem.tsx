import { useMutation } from '@apollo/client'
import ShareIcon from '@assets/icons/share.svg'
import TrashIcon from '@assets/icons/trashWhiteIcon.svg'
import { formatDate, formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import Text from '@components/shared/Text'
import { Config } from '@config/appConfig'
import { TextVariantTypes } from '@constants/textVariants'
import * as Clipboard from 'expo-clipboard'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Linking, Pressable, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { REMOVE_SHARE, ShareDTO } from '@/apollo/queries/shareProject.schema'
import { Spinner } from '@ui-kitten/components'

interface Props extends ShareDTO {
  refetch: () => void
  lp: number
}

const ShareProjectItem = ({ id, lp, friendlyName, createdAt, refetch }: Props) => {
  const { t } = useTranslation()
  const [loading, setLoading] = useState(false)
  const [removeSharedLinkRequest] = useMutation(REMOVE_SHARE)

  const removeShare = () => {
    setLoading(true)
    removeSharedLinkRequest({
      variables: {
        shareId: id,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Share.item.remove.success'),
          position: 'bottom',
        })
        refetch()
      })
      .catch((error) => {
        console.error('makePurchased Task', JSON.stringify(error))
        Toast.show({
          type: 'error',
          text1: t('Share.item.remove.error'),
          position: 'bottom',
        })
      })
      .finally(() => setLoading(false))
  }

  const makeClipboard = (copy: string) => {
    Clipboard.setString(copy || '')
    Toast.show({
      type: 'success',
      text1: t('Share.item.copy.success'),
      position: 'bottom',
    })
  }

  const linkWithId = useMemo(() => `${Config.FRONTEND_APP_URL}/share/${id}`, [id])
  const linkWithFriendlyName = useMemo(
    () => `${Config.FRONTEND_APP_URL}/share/${friendlyName}`,
    [friendlyName]
  )

  const feedContent = useMemo(() => {
    return (
      <View className="w-full px-3 lg:px-0 ">
        <View className="flex flex-col lg:flex-row">
          <View className="mt-2 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:w-[150px] lg:items-center lg:border-r lg:w-[25%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Share.item.header.id')}
            </Text>
            <Pressable onPress={() => makeClipboard(linkWithId)}>
              <View className="flex w-max flex-row items-center justify-center gap-1 rounded-[8px] bg-gray-200 p-3 lg:h-auto lg:px-1 lg:py-0">
                <ShareIcon width={16} height={16} />
                <Text variant={TextVariantTypes.BOLD_12}>{id}</Text>
              </View>
            </Pressable>
          </View>
          <View className="flex w-full justify-center border-[#DCDCDC] lg:w-[150px]  lg:items-center lg:border-r  lg:w-[20%] ">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Share.item.header.friendlyName')}
            </Text>
            {friendlyName && (
              <Pressable onPress={() => makeClipboard(linkWithFriendlyName)}>
                <View className="flex w-max flex-row items-center justify-center gap-1 rounded-[8px] bg-gray-200 p-3 lg:h-auto lg:px-1 lg:py-0">
                  <ShareIcon width={16} height={16} />
                  <Text variant={TextVariantTypes.BOLD_12}>{friendlyName}</Text>
                </View>
              </Pressable>
            )}
          </View>
          <View className="mt-2 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:w-[150px] lg:border-r lg:px-2 lg:w-[15%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Share.item.header.created')}
            </Text>
            <Text variant={TextVariantTypes.NEUTRAL_10} className="uppercase">
              {formatDateWithFullDay(new Date(createdAt), i18n.language)}
            </Text>
          </View>
          <View className="mt-2 hidden w-full items-center justify-center border-[#DCDCDC] lg:mt-0 lg:flex lg:w-[200px] lg:border-r lg:w-[20%]" />
          <View className="mt-2 flex w-full flex-col justify-between border-[#DCDCDC] p-2 lg:mt-0 lg:w-[150px] lg:flex-row lg:items-center lg:w-[20%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Share.item.header.action')}
            </Text>
            <Pressable
              onPress={removeShare}
              className="mt-[5px] hidden h-[32px] w-full flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 lg:flex lg:m-0 lg:w-auto">
              {loading ? (
                <Spinner status="basic" />
              ) : (
                <Text variant={TextVariantTypes.WHITE_12}>{t('Share.remove')}</Text>
              )}
              <TrashIcon />
            </Pressable>
          </View>
        </View>
      </View>
    )
  }, [id, friendlyName, createdAt, removeShare, t, formatDate])
  return (
    <View className="">
      <View
        className={`border-1 ${lp === 1 ? 'rounded-tl-none rounded-tr-none' : ''}  mb-3 rounded-[8px] border-neutral bg-white`}>
        {feedContent}
      </View>
    </View>
  )
}

export default ShareProjectItem
