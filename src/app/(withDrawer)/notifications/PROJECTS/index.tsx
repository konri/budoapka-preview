import { ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import HeaderNav from '@components/shared/HeaderNav'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery } from '@apollo/client'
import {
  GET_PROJECT_BY_ID,
  GetMyColabProjectByIdResponse,
} from '@/apollo/queries/projects.schema'
import {
  isNotificationToScreen,
  NotificationClickContent,
} from '@/services/notification'
import ProjectItem from '@components/ProjectsContent/ProjectItem'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { Screens } from '@config/model/screens'
import Toast from 'react-native-toast-message'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'

const ProjectNotificationScreen = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const { notificationType, notificationId } = useNotificationContext()

  const { notification: notificationRaw } = useLocalSearchParams<{
    notification?: string
  }>()

  const notification = JSON.parse(
    notificationRaw || '',
  ) as NotificationClickContent

  const { data, error, loading, refetch } =
    useQuery<GetMyColabProjectByIdResponse>(GET_PROJECT_BY_ID, {
      variables: {
        id: notification?.data?.projectId,
      },
    })

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.PROJECTS, notificationType)
    ) {
      refetch()
    }
  }, [notificationType, notificationId])

  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: t('Projects.errorTitle'),
        position: 'bottom',
      })
    }
    console.error(JSON.stringify(error))
  }, [error])

  return (
    <View className="flex-1 bg-mainBg">
      <View className="px-7">
        <HeaderNav label={notification.title} goBackCallback={goBack} />
      </View>
      {!loading && !error && data?.getMyColabProjectById && (
        <ScrollView showsVerticalScrollIndicator={false} className="scrollbar-hide">
          <ProjectItem project={data?.getMyColabProjectById} />
        </ScrollView>
      )}

      {!loading && error && (
        <View className="pt-3 flex-col px-5">
          <Text variant={TextVariantTypes.DEFAULT_17}>
            {notification.title}
          </Text>
          <Text variant={TextVariantTypes.NEUTRAL_14}>{notification.body}</Text>
        </View>
      )}

      {loading && <View className="w-full h-full justify-center items-center"><Spinner status={'warning'} /></View>}
    </View>
  )
}

export default ProjectNotificationScreen
