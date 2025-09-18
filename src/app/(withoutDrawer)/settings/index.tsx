import React, { useCallback, useEffect, useState } from 'react'
import { Pressable, ScrollView, Share, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Text from '@components/shared/Text'
import { useRouter } from 'expo-router'
import Divider from '@components/shared/Divider'
import EditProfileIcon from '@assets/icons/settings/edit.svg'
import SubscriptionIcon from '@assets/icons/settings/subscription.svg'
import VoucherIcon from '@assets/icons/settings/voucher.svg'
import LockIcon from '@assets/icons/settings/lock.svg'
import NotificationsIcon from '@assets/icons/settings/notifications.svg'
import TranslateIcon from '@assets/icons/settings/translate.svg'
import SupportIcon from '@assets/icons/settings/support_agent.svg'
import RateUsIcon from '@assets/icons/settings/rateUsIcon.svg'
import ShareAppIcon from '@assets/icons/settings/shareAppIcon.svg'
import InfoIcon from '@assets/icons/settings/info.svg'
import HeaderNav from '@components/shared/HeaderNav'
import { useTranslation } from 'react-i18next'

import LogoutIcon from '@assets/icons/settings/logoutIcon.svg'
import { useUserStore } from '@store/user'
import * as StoreReview from 'expo-store-review'
import { UserRole } from '@config/model/userRole'
import { useSubscription } from '@app/(withoutDrawer)/subscription/useSubscription'
import Toast from 'react-native-toast-message'
import { SelectorBy } from '@app/(withoutDrawer)/subscription'

const Settings = () => {
  const router = useRouter()
  const { t } = useTranslation()
  const { restoreSubscription } = useSubscription({
    selectorBy: SelectorBy.month,
  })
  const { role } = useUserStore((state) => state)
  const [canRate, setCanRate] = useState(true)

  const handleLogout = () => {
    router.navigate('/(withoutDrawer)/settings/logoutAccount')
  }

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  useEffect(() => {
    StoreReview.hasAction()
      .then((hasAction) => {
        setCanRate(hasAction)
      })
      .catch(() => {
        setCanRate(false)
      })
  }, [])

  const handleRateUs = () => {
    void StoreReview.requestReview()
  }

  const shareText = async (text: string) => {
    try {
      await Share.share({
        message: text,
      })
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const onRestoreSubscription = () => {
    restoreSubscription().then((res) => {
      if (res) {
        Toast.show({
          type: 'success',
          text1: t('Settings.restoreSuccess'),
          position: 'bottom',
        })
      } else {
        Toast.show({
          type: 'error',
          text1: t('Settings.restoreError'),
          position: 'bottom',
        })
      }
    })
  }

  return (
    <SafeAreaView edges={['right', 'top', 'left']} className="flex-1 w-full">
      <ScrollView className="flex flex-col">
        <View className="px-7">
          <HeaderNav label={t('DrawerMenu.settings')} goBackCallback={goBack} />
        </View>
        <View className="bg-white mx-7 px-4 rounded-2xl shadow-xl mb-5">
          <Pressable
            onPress={() => router.push('/settings/editProfile')}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3 pr-0">
              {t(
                role === UserRole.OWNER
                  ? 'Settings.editProfileCompany'
                  : 'Settings.editProfile',
              )}
            </Text>
            <EditProfileIcon width={30} fill="#AEAEAE" className="m-5 mr-0" />
          </Pressable>
          <Divider />
          <Pressable
            onPress={() => router.push('/settings/changePassword')}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.changePassword')}</Text>
            <LockIcon width={30} className="m-5 mr-0" />
          </Pressable>
        </View>

        {role === UserRole.OWNER && (
          <View className="bg-white mx-7 px-4 rounded-2xl shadow-xl mb-5">
            <Pressable
              onPress={() => router.push('/settings/subscription')}
              className="flex flex-row justify-between"
            >
              <Text className="p-5 pl-3">{t('Settings.subscription')}</Text>
              <SubscriptionIcon width={30} className="m-5 mr-0" />
            </Pressable>
            <Divider />
            <Pressable
              onPress={onRestoreSubscription}
              className="flex flex-row justify-between"
            >
              <Text className="p-5 pl-3">{t('Settings.restore')}</Text>
              <SubscriptionIcon width={30} className="m-5 mr-0" />
            </Pressable>
            <Divider />
            <Pressable
              onPress={() => router.push('/settings/voucher')}
              className="flex flex-row justify-between"
            >
              <Text className="p-5 pl-3">{t('Settings.voucher')}</Text>
              <VoucherIcon width={30} className="m-5 mr-0" />
            </Pressable>
          </View>
        )}

        <View className="bg-white mx-7 px-4 rounded-2xl shadow-xl mb-5">
          <Pressable
            onPress={() => shareText(`${t('Settings.shareAppMessage')}`)}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.shareApp')}</Text>
            <ShareAppIcon width={30} className="m-5 mr-0" />
          </Pressable>
          {canRate && (
            <>
              <Divider />
              <Pressable
                onPress={handleRateUs}
                className="flex flex-row justify-between"
              >
                <Text className="p-5 pl-3">{t('Settings.rateUs')}</Text>
                <RateUsIcon width={30} className="m-5 mr-0" />
              </Pressable>
            </>
          )}
          <Divider />
          <Pressable
            onPress={() => router.push('/settings/contactUs')}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.contactUs')}</Text>
            <SupportIcon width={30} className="m-5 mr-0" />
          </Pressable>
        </View>

        <View className="bg-white mx-7 px-4 rounded-2xl shadow-xl mb-5">
          <Pressable
            onPress={() => router.push('/notifications/list')}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.notifications')}</Text>
            <NotificationsIcon width={30} className="m-5 mr-0" />
          </Pressable>
          <Divider />
          <Pressable
            onPress={() => router.push('/settings/language')}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.language')}</Text>
            <TranslateIcon width={30} className="m-5 mr-0" />
          </Pressable>
          <Divider />
          <Pressable
            onPress={() => router.push('/settings/about')}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.about')}</Text>
            <InfoIcon width={30} className="m-5 mr-0" />
          </Pressable>
        </View>

        <View className="bg-white mx-7 px-4 rounded-2xl shadow-xl mb-5">
          <Pressable
            onPress={handleLogout}
            className="flex flex-row justify-between"
          >
            <Text className="p-5 pl-3">{t('Settings.logout')}</Text>
            <LogoutIcon width={30} className="m-5 mr-0" />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Settings
