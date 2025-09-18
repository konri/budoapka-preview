import { useMutation, useQuery } from '@apollo/client'
import { NotificationItem } from '@app/(withDrawer)/notifications/list/NotificationItem'
import { SectionDivider } from '@app/(withDrawer)/notifications/list/SectionDivider'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import MarkNotificationIcon from '@assets/icons/markReadNotification.svg'
import HeaderNav from '@components/shared/HeaderNav'
import { Spinner } from '@ui-kitten/components'
import { differenceInDays } from 'date-fns'
import { useFocusEffect, useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  Linking,
  Pressable,
  RefreshControl,
  SectionList,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Toast from 'react-native-toast-message'

import {
  GET_MY_NOTIFICATIONS,
  GetNotificationListQueryResponse,
  MARK_AS_READ_ALL_NOTIFICATION,
  NotificationDto,
} from '@/apollo/queries/notifications.schema'
import Text from "@components/shared/Text";
import { TextVariantTypes } from "@constants/textVariants";
import AddProjectIcon from "@assets/icons/add_project.svg";
import { Action, useActionServiceContext } from '@/components/ActionService/ActionServiceProvider'

interface NotificationListScreenProps {
  projectId?: string
}
const NotificationListScreen = ({ projectId }: NotificationListScreenProps) => {
  const { t } = useTranslation()
  const [loadingMore, setLoadingMore] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [rawState, setRawState] = useState<NotificationDto[]>([])
  const { executeAction } = useActionServiceContext()

  const [markAsReadAll] = useMutation(MARK_AS_READ_ALL_NOTIFICATION)
  const { notificationType, notificationId } = useNotificationContext()

  const { data, error, loading, refetch, fetchMore } = useQuery<GetNotificationListQueryResponse>(
      GET_MY_NOTIFICATIONS,
      {
        fetchPolicy: 'cache-first',
        nextFetchPolicy: 'standby',
        variables: {
          projectId,
          skip: 0,
        },
      }
  )

  const onMarkAsReadAll = useCallback(() => {
    markAsReadAll({
      variables: {
        projectId,
      },
    })
        .then(() => {
          Toast.show({
            type: 'success',
            text1: t('NotificationList.markedAsReadAll'),
            position: 'bottom',
          })
          executeAction(Action.NOTIFICATION_AMOUNT_UPDATED)
          refetch()
        })
        .catch((err) => {
          console.error(err)
          Toast.show({
            type: 'error',
            text1: t('NotificationList.markAsReadError'),
            position: 'bottom',
          })
        })
  }, [])

  useEffect(() => {
    if (notificationId && notificationType) {
      refetch()
    }
  }, [notificationType, notificationId])

  useEffect(() => {
    if (data?.getNotificationList.items) {
      setRawState(data?.getNotificationList.items)
    }
  }, [data])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetch().then(() => {
      setRefreshing(false)
    })
  }, [])

  useFocusEffect(
      useCallback(() => {
        onRefresh()
      }, [])
  )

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

  const formatCreatedDate = (createdAt: Date) => {
    const currentDate = new Date()
    const createdDate = new Date(createdAt)

    const dayDifference = differenceInDays(currentDate, createdDate)

    if (dayDifference === 0) {
      return t('NotificationList.today')
    } else if (dayDifference === 1) {
      return t('NotificationList.yesterday')
    } else if (dayDifference > 1 && dayDifference <= 30) {
      return t('NotificationList.days', { day: dayDifference })
    } else {
      return t('NotificationList.month')
    }
  }

  const sectionData = useMemo(() => {
    const objectsGroupedByDate = rawState.reduce((groups, item) => {
      const date = formatCreatedDate(item.createdAt)

      if (!groups[date]) {
        groups[date] = []
      }

      groups[date].push(item)

      return groups
    }, {})

    return Object.keys(objectsGroupedByDate).map((key) => ({
      title: key,
      data: objectsGroupedByDate[key],
    }))
  }, [rawState])

  const fetchMoreData = useCallback(() => {
    if (loadingMore) {
      console.log('loding more true')
      return
    }

    if (data && !loadingMore && rawState.length < data.getNotificationList.total) {
      setLoadingMore(true)
      console.log('getting...', rawState.length, data.getNotificationList.total)
      fetchMore({
        variables: {
          skip: rawState.length,
        },
        updateQuery: (prev, { fetchMoreResult }) => {
          console.log('fetchMoreResult', fetchMoreResult)
          if (!fetchMoreResult) return prev
          const newItems = fetchMoreResult.getNotificationList.items.filter(
              (item) => !rawState.some((rawItem) => rawItem.id === item.id)
          )
          setRawState([...rawState, ...newItems])
          return {
            getNotificationList: {
              ...prev.getNotificationList,
              items: [
                ...prev.getNotificationList.items,
                ...fetchMoreResult.getNotificationList.items,
              ],
            },
          }
        },
      }).then((response) => {
        setLoadingMore(false)
      })
    }
  }, [data, loadingMore, fetchMore, rawState])

  return (
      <View className="flex-1 w-full">
        <View className="px-2 pb-4">
          <Pressable
              onPress={onMarkAsReadAll}
              className="h-[40px] w-max flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 ">
            <Text variant={TextVariantTypes.WHITE_17}>{t('NotificationList.markAllNotificationBtn')}</Text>
            <MarkNotificationIcon />
          </Pressable>
        </View>
        <SectionList
            sections={sectionData}
            keyExtractor={(item, index) => item.id}
            renderItem={({ item }) => <NotificationItem {...item} />}
            renderSectionHeader={({ section: { title } }) => <SectionDivider title={title} />}
            onEndReached={fetchMoreData}
            onEndReachedThreshold={0.5}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
        />

        {loading && (
            <View className="flex-1 w-full items-center justify-center">
              <Spinner status="warning" />
            </View>
        )}
      </View>
  )
}

export default NotificationListScreen
