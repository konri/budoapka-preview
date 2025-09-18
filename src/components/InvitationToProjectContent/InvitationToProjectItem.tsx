import ShareIcon from '@assets/icons/share.svg'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { formatDate, formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import {
  InvitationStatus,
  InvitationStatusBadge,
} from '@components/InvitationToProjectContent/InvitationStatusBadge'
import Text from '@components/shared/Text'
import { Config } from '@config/appConfig'
import { TextVariantTypes } from '@constants/textVariants'
import * as Clipboard from 'expo-clipboard'
import i18n from 'i18next'
import React, { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {  Pressable, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { InvitationToProjectDTO } from '@/apollo/queries/invitation.schema'

interface Props extends InvitationToProjectDTO {
  refetch: () => void
  lp: number
}

const InvitationToProjectItem = ({ id, lp, email, user, isExpired, createdAt }: Props) => {
  const { t } = useTranslation()

  const makeClipboard = (copy: string) => {
    Clipboard.setString(copy || '')
    Toast.show({
      type: 'success',
      text1: t('Share.item.copy.success'),
      position: 'bottom',
    })
  }

  const linkWithId = useMemo(() => `${Config.FRONTEND_APP_URL}/invitation/${id}`, [id])

  const feedContent = useMemo(() => {
    return (
      <View className="w-full px-3 lg:px-0 ">
        <View className="flex flex-col lg:flex-row">
            <View className="mt-2 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:w-[150px] lg:items-center lg:border-r lg:w-[25%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Invitation.item.header.id')}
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
              {t('Invitation.item.header.email')}
            </Text>
            <Pressable onPress={() => makeClipboard(email)}>
              <View className="flex w-max flex-row items-center justify-center gap-1 rounded-[8px] bg-gray-200 p-3 lg:h-auto lg:px-1 lg:py-0">
                <ShareIcon width={16} height={16} />
                <Text variant={TextVariantTypes.BOLD_12}>{email}</Text>
              </View>
            </Pressable>
          </View>
          <View className="mt-2 flex w-full justify-center border-[#DCDCDC] lg:mt-0 lg:w-[150px] lg:border-r lg:px-2 lg:w-[15%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Invitation.item.header.created')}
            </Text>
            <Text variant={TextVariantTypes.NEUTRAL_10} className="uppercase">
              {formatDateWithFullDay(new Date(createdAt), i18n.language)}
            </Text>
          </View>
          <View className="mt-2 hidden w-full items-center justify-center border-[#DCDCDC] lg:mt-0 lg:flex lg:w-[100px] lg:border-r  lg:w-[15%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Invitation.item.header.status')}
            </Text>
            <InvitationStatusBadge
              status={
                user
                  ? InvitationStatus.ACCEPTED
                  : isExpired
                    ? InvitationStatus.EXPIRED
                    : InvitationStatus.SENT
              }
            />
          </View>
          <View className="mt-2 flex w-full flex-col justify-between border-[#DCDCDC] p-2 lg:mt-0 lg:w-[250px] lg:flex-row lg:items-center  lg:w-[25%]">
            <Text variant={TextVariantTypes.NEUTRAL_12} className="flex lg:hidden">
              {t('Invitation.item.header.acceptedBy')}
            </Text>
            {user ? (
              <View className="flex  flex-row items-center lg:justify-center">
                <MemberAvatar medium picture={user.picture} />
                <Text variant={TextVariantTypes.BOLD_12} className="ml-2">
                  {user.name}
                </Text>
              </View>
            ) : (
              <Text variant={TextVariantTypes.NEUTRAL_10}>{t('Invitation.item.noUser')}</Text>
            )}
          </View>
        </View>
      </View>
    )
  }, [id, email, createdAt, user, t, formatDate])
  return (
    <View className="">
      <View
        className={`border-1 ${lp === 1 ? 'rounded-tl-none rounded-tr-none' : ''}  mb-3 rounded-[8px] border-neutral bg-white`}>
        {feedContent}
      </View>
    </View>
  )
}

export default InvitationToProjectItem
