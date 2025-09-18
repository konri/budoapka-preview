import React, { useCallback } from 'react'
import { Pressable, SafeAreaView, View } from 'react-native'
import Text from '@components/shared/Text'
import BackArrow from '@assets/icons/backArrow.svg'
import EmergencyIcon from '@assets/icons/warning.svg'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import Divider from '@components/shared/Divider'
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import Toast from 'react-native-toast-message'
import { REMOVE_NOTIFICATION_TOKEN } from '@/apollo/queries/notifications.schema'
import messaging from '@react-native-firebase/messaging'
import { useUserStore } from '@store/user'

const LogoutModal = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const clearStore = useUserStore((state) => state.clearStore)
  const [loading, setLoading] = React.useState(false)
  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const [removeNotificationToken] = useMutation(REMOVE_NOTIFICATION_TOKEN)

  const handleLogout = () => {
    setLoading(true)
    messaging()
      .getToken()
      .then((token) => {
        console.log('pkb734 token', token)
        removeNotificationToken({ variables: { token } })
          .then(() => {
            setLoading(false)
            SecureStore.setItem(Config.TOKEN_KEY, '')
            if (router.canDismiss()) router.dismissAll()
            clearStore()
            Toast.show({
              type: 'success',
              text1: t('Settings.LogoutAccount.success'),
              position: 'bottom',
            })
            router.replace('/')
          })
          .catch((e) => {
            console.error('pkb734 removeNotificationToken', e)
            setLoading(false)
            SecureStore.setItem(Config.TOKEN_KEY, '')
            if (router.canDismiss()) router.dismissAll();
            clearStore()
            Toast.show({
              type: 'success',
              text1: t('Settings.LogoutAccount.success'),
              position: 'bottom',
            })
            router.replace('/')
          })
      })
      .catch(() => {
        setLoading(false)
        SecureStore.setItem(Config.TOKEN_KEY, '')
        if (router.canDismiss()) router.dismissAll();
        clearStore()
        Toast.show({
          type: 'success',
          text1: t('Settings.LogoutAccount.success'),
          position: 'bottom',
        })
        router.replace('/')
      })
  }

  return (
    <SafeAreaView className="flex-1 bg-mainBg">
      <View className=" gap-10 flex-1 p-7">
        <Pressable onPress={goBack}>
          <BackArrow />
        </Pressable>
        <View className="p-7 bg-white shadow-xl border-0.5 border-neutral rounded-24px items-center">
          <EmergencyIcon width={100} height={100} />
          <Text className="text-center p-4 text-small36">
            {t('Settings.LogoutAccount.title')}
          </Text>

          <Divider />

          <Text
            className="p-4 text-center"
            variant={TextVariantTypes.DEFAULT_16}
          >
            {t('Settings.LogoutAccount.description')}
          </Text>
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Settings.LogoutAccount.descriptionSure')}
          </Text>
        </View>

        <Pressable
          onPress={handleLogout}
          className="bg-mainAccent h-40px rounded-20px justify-center items-center"
        >
          {loading ? (
            <Spinner status="basic" />
          ) : (
            <Text variant={TextVariantTypes.WHITE_17}>
              {t('Settings.LogoutAccount.delete')}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={goBack}
          className="bg-white border-0.5 border-neutral h-40px rounded-20px justify-center items-center"
        >
          <Text variant={TextVariantTypes.DEFAULT_17}>
            {t('Settings.LogoutAccount.cancel')}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

export default LogoutModal
