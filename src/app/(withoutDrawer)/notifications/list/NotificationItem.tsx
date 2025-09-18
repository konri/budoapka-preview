import { Pressable, View } from 'react-native'
import { TextVariantTypes } from '@constants/textVariants'
import Text from '@components/shared/Text'
import {MARK_AS_READ_NOTIFICATION, NotificationDto} from '@/apollo/queries/notifications.schema'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { useCallback, useMemo } from 'react'
import {
  NotificationClickContent,
  NotificationTypeToScreen,
} from '@/services/notification'
import { useRouter } from 'expo-router'
import {useMutation} from "@apollo/client";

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
  const parsedDate = useMemo(() => {
    const date = new Date(createdAt)
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    const hour = `${date.getHours()}`.padStart(2, '0')
    const minutes = `${date.getMinutes()}`.padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day} ${hour}:${minutes}`
  }, [createdAt])
  const onPressNotification = useCallback(() => {
    const remoteNotification: NotificationClickContent = {
      title,
      body,
      data: JSON.parse(additionalParams),
    }
    const notificationPath =
      NotificationTypeToScreen[remoteNotification.data.type]
    const notification = JSON.stringify(remoteNotification)
    if (notificationPath) {
      router.navigate({
        pathname: `/(withoutDrawer)/notifications/${notificationPath}`,
        params: { notification },
      })
      markAsReadNotification({
        variables: { id },
      }).then(() => {
        console.log('mark as read for notification', notification)
      })
    }
  }, [])
  return (
    <Pressable
      onPress={onPressNotification}
      className={`w-full px-5 py-2 ${isRead ? 'opacity-50' : 'opacity-100'}`}
    >
      <View className="w-full flex-row justify-center items-center rounded-20px border border-lightNeutral bg-white shadow-xl px-[20px] py-[20px]">
        <View
          className="absolute left-0 top-0 rounded-full w-[12px] h-[12px]"
          style={{ backgroundColor: project?.color }}
        />
        <View className="pr-[16px] py-2">
          <MemberAvatar picture={creator?.picture || ''} />
        </View>
        <View className="flex-1">
          <Text variant={TextVariantTypes.NEUTRAL_14}>{parsedDate}</Text>
          <Text variant={TextVariantTypes.DEFAULT_14}>{body}</Text>
        </View>
      </View>
    </Pressable>
  )
}
