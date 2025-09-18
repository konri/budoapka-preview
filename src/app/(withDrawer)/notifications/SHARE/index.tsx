import { View } from 'react-native'
import HeaderNav from '@components/shared/HeaderNav'
import React, { useCallback } from 'react'      
import { useLocalSearchParams, useRouter } from 'expo-router'
import {
  NotificationClickContent,
} from '@/services/notification'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'


const ShareNotificationScreen = () => {
  const router = useRouter()
  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])


  const { notification: notificationRaw } = useLocalSearchParams<{
    notification?: string
  }>()

  const notification = JSON.parse(
    notificationRaw || '',
  ) as NotificationClickContent


  return (
    <View className="flex-1 bg-mainBg">
      <View className="px-7">
        <HeaderNav label={notification.title} goBackCallback={goBack} />
      </View>
      
        <View className="pt-3 flex-col px-5">
          <Text variant={TextVariantTypes.DEFAULT_17}>
            {notification.title}
          </Text>
          <Text variant={TextVariantTypes.NEUTRAL_14}>{notification.body}</Text>
        </View>

    </View>
  )
}

export default ShareNotificationScreen
