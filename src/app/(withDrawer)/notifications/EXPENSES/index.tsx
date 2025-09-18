import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { SafeAreaView } from 'react-native-safe-area-context'
import HeaderNav from '@components/shared/HeaderNav'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useQuery } from '@apollo/client'
import {
  isNotificationToScreen,
  NotificationClickContent,
} from '@/services/notification'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { Screens } from '@config/model/screens'
import Toast from 'react-native-toast-message'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Feed, { FeedType } from '@components/OverviewScreen/Feed'

import { GET_EXPENSE_BY_ID, GetExpenseByIdResponse } from '@/apollo/queries/expense.schema'

const ExpensesNotificationScreen = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const feedScrollRef = useRef<ScrollView>(null!)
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

  const { data, error, loading, refetch } = useQuery<GetExpenseByIdResponse>(
    GET_EXPENSE_BY_ID,
    {
      variables: {
        id: notification?.data?.expenseId,
      },
    },
  )

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.EXPENSES, notificationType)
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
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 20}
      >
        <View className="px-7">
          <HeaderNav label={notification.title} goBackCallback={goBack} />
        </View>
        {!loading && !error && data?.getExpenseById && (
          <ScrollView 
            ref={feedScrollRef}
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
            }}
          >
            <Feed
              {...data?.getExpenseById}
              type={FeedType.EXPENSE}
              title={notification.title}
              createdAt={data?.getExpenseById?.createdAt?.toString() || ''}
              project={data?.getExpenseById?.project as any}
              refetchFeeds={refetch}
              typeExpense={data?.getExpenseById?.type}
              scrollRef={feedScrollRef}
            />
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
      </KeyboardAvoidingView>
    </View>
  )
}

export default ExpensesNotificationScreen
