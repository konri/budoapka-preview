import { useMutation } from '@apollo/client'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import {
  formatDateHoursAndMinutes,
  formatDateWithHour,
} from '@components/Filters/DateRangeSelector'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useMemo } from 'react'
import { Trans } from 'react-i18next'
import { Pressable, View } from 'react-native'

import { MARK_AS_READ_NOTIFICATION, NotificationDto } from '@/apollo/queries/notifications.schema'
import { NotificationClickContent, NotificationTypeToScreen } from '@/services/notification'
import { useTruncateName } from '@/services/useTruncateName'
import { Action, useActionServiceContext } from '@/components/ActionService/ActionServiceProvider'

interface NotificationItemProps extends NotificationDto {}

export const NotificationItem = ({
  id,
  title,
  createdAt,
  creator,
  body,
  project,
  additionalParams,
  isRead,
}: NotificationItemProps) => {
  const router = useRouter()
  const [markAsReadNotification] = useMutation(MARK_AS_READ_NOTIFICATION)
  const { executeAction } = useActionServiceContext() // ✅ Move hook to top level
  
  const onPressNotification = useCallback(() => {
    const remoteNotification: NotificationClickContent = {
      title,
      body,
      data: JSON.parse(additionalParams),
    }
    const notificationPath = NotificationTypeToScreen[remoteNotification.data.type]
    const notification = JSON.stringify(remoteNotification)
    if (notificationPath) {
      router.navigate({
        pathname: `/notifications/${notificationPath}`,
        params: { notification },
      })
      markAsReadNotification({
        variables: { id },
      }).then(() => {
        console.log('mark as read for notification', notification)
        executeAction(Action.NOTIFICATION_AMOUNT_UPDATED)
      })
    }
  }, [executeAction, markAsReadNotification, router, id, title, body, additionalParams])

  const truncatedName = useTruncateName(creator?.name || '', 20)
  return (
    <Pressable
      onPress={onPressNotification}
      className={`w-full  py-2 mb-2 ${isRead ? 'opacity-50' : 'opacity-100'}`}>
      <View className="mb-2 flex-row items-center gap-3">
        <View className="h-24px w-32px items-center justify-center">
          <MemberAvatar
            picture={
              creator?.picture
                ? creator?.picture[4] === ':'
                  ? `${creator?.picture?.slice(0, 4)}s${creator?.picture?.slice(4)}`
                  : creator?.picture
                : ''
            }
            medium
          />
        </View>
        <Text variant={TextVariantTypes.DEFAULT_14}>
          <Trans
            i18nKey="NotificationList.addedAction"
            components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
            values={{
              name: truncatedName,
            }}
          />
        </Text>

        <View className="h-[1px] flex-1 bg-neutral" />
        <Text variant={TextVariantTypes.NEUTRAL_14}>
          {formatDateHoursAndMinutes(new Date(createdAt), i18n.language)}
        </Text>
      </View>

      <View className="flex w-full flex-row">
        <View
          className="ml-[12px] h-full w-[6px] flex-shrink-0"
          style={{ backgroundColor: project?.color || 'black' }}
        />
        <View className="flex-1 pl-4 min-h-[40px]">
          <Text variant={TextVariantTypes.DEFAULT_16}>{body}</Text>
        </View>
      </View>
    </Pressable>
  )
}
