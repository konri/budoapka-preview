import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import React, { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { REMOVE_NOTIFICATION_TOKEN } from '../../../../apollo/queries/notifications.schema'
import BackArrow from '../../../../assets/icons/backArrow.svg'
import EmergencyIcon from '../../../../assets/icons/warning.svg'
import Divider from '../../../../components/shared/Divider'
import Text from '../../../../components/shared/Text'
import { Config } from '../../../../config/appConfig'
import { TextVariantTypes } from '../../../../constants/textVariants'
import { useUserStore } from '../../../../store/user'
import * as SecureStore from 'expo-secure-store'
import messaging from '@react-native-firebase/messaging'

const LogoutModal = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const clearStore = useUserStore((state) => state.clearStore)
  const [loading, setLoading] = React.useState(false)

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
            if (router.canDismiss()) router.dismissAll()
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
        if (router.canDismiss()) router.dismissAll()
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
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        width: '100%',
        alignItems: 'center',
      }}
    >
      <View className=" w-full flex-1 rounded-[8px]  lg:px-[24px] py-3 lg:w-[800px] lg:px-0">
        <View className=" h-full  lg:px-4 py-4">
          <View className=" flex-1 gap-10 p-7">
            <View className="border-0.5 items-center rounded-24px border-neutral bg-white p-7">
              <EmergencyIcon width={100} height={100} />
              <Text className="p-4 text-center text-small36">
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
              className="h-40px items-center justify-center rounded-[8px] bg-mainAccent"
            >
              {loading ? (
                <Spinner status="basic" />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('Settings.LogoutAccount.delete')}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export default LogoutModal
