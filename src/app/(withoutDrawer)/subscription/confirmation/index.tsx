import React, { useCallback, useMemo, useState } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useLocalSearchParams, useRouter } from 'expo-router'
import HeaderNav from '@components/shared/HeaderNav'
import { SelectorBy, SubscriptionCard } from '@app/(withoutDrawer)/subscription'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import { Card } from '@components/Card/Card'
import Divider from '@components/shared/Divider'
import PrimaryButton from '@components/Button/Button'
import Colors from '@constants/colors'
import { useSubscription } from '@app/(withoutDrawer)/subscription/useSubscription'
import Toast from 'react-native-toast-message'
import { SuccessModalType } from '@app/(withoutDrawer)/successModal'
import { Spinner } from '@ui-kitten/components'
import { ActiveCode } from '@app/(withoutDrawer)/subscription/confirmation/ActiveCode'

const SubscriptionConfirmation = () => {
  const router = useRouter()
  const { t } = useTranslation()
  const [code, setCode] = useState('')

  const { subscriptionCard } = useLocalSearchParams<{
    subscriptionCard: string
  }>()

  const subscriptionCardOriginalsData = useMemo(() => {
    return JSON.parse(subscriptionCard) as SubscriptionCard
  }, [subscriptionCard])

  const { data, loading, purchaseSubscription } = useSubscription({
    selectorBy: subscriptionCardOriginalsData.selector || SelectorBy.month,
    code,
  })

  const subscriptionCardData = useMemo(() => {
    if (!loading) {
      const parsedSubscription = JSON.parse(
        subscriptionCard,
      ) as SubscriptionCard
      const subscription = data.find(
        (item) => item.paymentCode === parsedSubscription.paymentCode,
      )
      return subscription
    }
    return undefined
  }, [subscriptionCard, data, loading, code])

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const onAction = () => {
    if (subscriptionCardData && subscriptionCardData.subscriptionPackage) {
      purchaseSubscription(
        subscriptionCardData.subscriptionPackage as any,
        subscriptionCardData.id,
        code,
      ).then((res) => {
        if (res) {
          router.push({
            pathname: '/successModal',
            params: {
              canGoBack: false,
              type: SuccessModalType.subscriptionPlan,
            },
          })
        } else {
          Toast.show({
            type: 'error',
            text1: t('SubscriptionCheckout.error'),
            position: 'bottom',
          })
        }
      })
    } else {
      Toast.show({
        type: 'error',
        text1: t('SubscriptionCheckout.error'),
        position: 'bottom',
      })
    }
  }

  return (
    <SafeAreaView className="flex-1" edges={['right', 'top', 'left', 'bottom']}>
      <ScrollView className="flex-1 w-full">
        <View className="px-7">
          <HeaderNav
            label={t('SubscriptionCheckout.title')}
            goBackCallback={goBack}
          />
        </View>
        <View className="flex flex-col">
          {loading && (
            <Card>
              <View className="flex flex-row justify-center items-center">
                <Spinner status={'control'} />
              </View>
            </Card>
          )}
          {!loading && subscriptionCardData && (
            <View className="px-8 ">
              <Card fullHeight={false}>
                <View className="h-auto">
                  <View className="flex pb-4">
                    <Text variant={TextVariantTypes.BOLD_16}>
                      {subscriptionCardData.title}
                    </Text>
                    <Text variant={TextVariantTypes.BOLD_16}>
                      {t('SubscriptionCheckout.premium')}
                    </Text>
                  </View>
                  <Divider />
                  <View className="flex py-4">
                    <Text variant={TextVariantTypes.DEFAULT_17}>
                      {subscriptionCardData.amountUsers === 1
                        ? t('SubscriptionCheckout.user')
                        : t('SubscriptionCheckout.users', {
                          amount: subscriptionCardData.amountUsers,
                        })}
                    </Text>
                    <Text variant={TextVariantTypes.DEFAULT_17}>
                      {t('SubscriptionCheckout.project')}
                    </Text>
                  </View>
                  <Divider />
                  <View className="flex py-4">
                    <Text variant={TextVariantTypes.DEFAULT_17}>
                      {subscriptionCardData.selector === SelectorBy.month
                        ? t('SubscriptionCheckout.billedMonthly')
                        : t('SubscriptionCheckout.billedYearly')}
                    </Text>
                  </View>
                </View>
              </Card>
              <ActiveCode onCodeSuccess={setCode} />
              <Card fullHeight={false}>
                <View className="flex flex-row justify-between items-center py-4">
                  <Text variant={TextVariantTypes.DEFAULT_17}>
                    {t('SubscriptionCheckout.subTotal')}
                  </Text>
                  <Text variant={TextVariantTypes.DEFAULT_17}>
                    {subscriptionCardOriginalsData.price.toFixed(2)}{' '}
                    {subscriptionCardData.currency}
                  </Text>
                </View>
                <View className="flex flex-row justify-between items-center py-4">
                  <Text variant={TextVariantTypes.DEFAULT_17}>
                    {t('SubscriptionCheckout.discount')}
                  </Text>
                  <Text variant={TextVariantTypes.DEFAULT_17}>
                    {(Number(subscriptionCardOriginalsData.price) -
                      Number(subscriptionCardData.price)).toFixed(2)}{' '}
                    {subscriptionCardData.currency}
                  </Text>
                </View>
                <Divider />

                <View className="flex flex-row justify-between items-center py-4">
                  <Text
                    variant={TextVariantTypes.DEFAULT_17}
                    style={{ color: Colors.mint }}
                  >
                    {t('SubscriptionCheckout.total')}
                  </Text>
                  <Text
                    variant={TextVariantTypes.BOLD_20}
                    style={{ color: Colors.mint }}
                  >
                    {subscriptionCardData.price.toFixed(2)} {subscriptionCardData.currency}
                  </Text>
                </View>
              </Card>
            </View>
          )}
          <View className="py-4 px-4 h-20% ">
            <PrimaryButton
              text={t('SubscriptionCheckout.proceed')}
              onPress={onAction}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default SubscriptionConfirmation
