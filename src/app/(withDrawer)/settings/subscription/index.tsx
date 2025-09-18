import { Pressable, SafeAreaView, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import React, { useCallback } from 'react'
import HeaderNav from '@components/shared/HeaderNav'
import { useSubscriptionCompanyStore } from '@store/subscription'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Divider from '@components/shared/Divider'
import { Card } from '@components/Card/Card'
import { useUserStore } from '@store/user'
import WarningIcon from '@assets/icons/emergencyIcon.svg'
import PrimaryButton from '@components/Button/Button'

const Subscription = () => {
  const router = useRouter()
  const { t } = useTranslation()
  const subscription = useSubscriptionCompanyStore((state) => state)
  const language = useUserStore((state) => state.language)

  const onSubscriptionRenewPress = () => {
    router.navigate({
      pathname: '/(withoutDrawer)/subscription',
      params: { canGoBack: true },
    })
  }

  const onFormRequestPress = () => {
    router.navigate({
      pathname: '/(withoutDrawer)/settings/contactUs',
    })
  }
  return (
    <SafeAreaView>
      <View className="px-7 h-full justify-between flex-col">
        <View>
          <HeaderNav
            label={t('Settings.Subscription.title')}
          />

          <Card fullHeight={false}>
            <View className="h-auto">
              <View className="flex pb-4">
                <Text variant={TextVariantTypes.BOLD_16}>
                  {subscription.plan.name}
                </Text>
                <Text variant={TextVariantTypes.BOLD_16}>
                  {t('SubscriptionCheckout.premium')}
                </Text>
              </View>
              <Divider />
              <View className="flex py-4">
                <Text variant={TextVariantTypes.DEFAULT_17}>
                  {subscription.plan.amountMembers === 1
                    ? t('SubscriptionCheckout.user')
                    : t('SubscriptionCheckout.users', {
                      amount: subscription.plan.amountMembers || 0,
                    })}
                </Text>
                <Text variant={TextVariantTypes.DEFAULT_17}>
                  {t('SubscriptionCheckout.project')}
                </Text>
              </View>
              <Divider />
              <View className="flex py-4">
                {subscription.expired && (
                  <View className="flex-row items-center mb-2">
                    <WarningIcon width={18} height={18} className="mr-2" />
                    <Text variant={TextVariantTypes.ERROR_14}>
                      {t('Settings.notActiveSubscription')}
                    </Text>
                  </View>
                )}
                <Text variant={TextVariantTypes.DEFAULT_17}>
                  {t('SubscriptionCheckout.endTime', {
                    date: new Date(subscription.endDate).toLocaleDateString(
                      language || 'en-US',
                      {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      },
                    ),
                  })}
                </Text>
              </View>
            </View>
          </Card>
        </View>
        <View>
          {!subscription.expired && (
              <Pressable onPress={onFormRequestPress}>
            <Text
              variant={TextVariantTypes.NEUTRAL_12}
              style={{ textAlign: 'justify', marginBottom: 10 }}
            >
              {t('SubscriptionCheckout.changeSubscriptionInfo')}
            </Text>
              </Pressable>
          )}
          <PrimaryButton
            text={t(
              subscription.expired
                ? 'SubscriptionCheckout.renewSubscriptionButton'
                : 'SubscriptionCheckout.changeSubscriptionButton',
            )}
            onPress={onSubscriptionRenewPress}
          />
        </View>
      </View>
    </SafeAreaView>
  )
}

export default Subscription
