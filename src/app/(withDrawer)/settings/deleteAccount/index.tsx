import React, { useCallback } from 'react'
import { Modal, Pressable, SafeAreaView, View } from 'react-native'
import Text from '@components/shared/Text'
import BackArrow from '@assets/icons/backArrow.svg'
import EmergencyIcon from '@assets/icons/emergencyIcon.svg'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import Divider from '@components/shared/Divider'
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import { DELETE_ACCOUNT } from '@/apollo/queries/profile.schema'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import Toast from 'react-native-toast-message'
import { REMOVE_NOTIFICATION_TOKEN } from '@/apollo/queries/notifications.schema'
import messaging from '@react-native-firebase/messaging'
import {useUserStore} from "@store/user";

const DeleteAccountModal = ({isOpen, onClose}: {isOpen: boolean, onClose: () => void}) => {
  const { t } = useTranslation()
  const router = useRouter()
  const clearStore = useUserStore((state) => state.clearStore)


  const [deleteAccount, { loading }] = useMutation(DELETE_ACCOUNT)
  const [removeNotificationToken] = useMutation(REMOVE_NOTIFICATION_TOKEN)

  const handleDeleteAccount = () => {
    messaging()
      .getToken()
      .then((token) => {
        removeNotificationToken({ variables: { token } })
          .then(() => {
            deleteAccount()
              .then(() => {
                SecureStore.setItem(Config.TOKEN_KEY, '')
                if (router.canDismiss()) router.dismissAll();
                clearStore()
                Toast.show({
                  type: 'success',
                  text1: t('Settings.DeleteAccount.success'),
                  position: 'bottom',
                })
                router.replace('/')
              })
              .catch((err) => {
                console.error('Delete account error', JSON.stringify(err))
                Toast.show({
                  type: 'error',
                  text1: t('Settings.DeleteAccount.error'),
                  position: 'bottom',
                })
              })
          })
          .catch((err) => {
            console.error('Delete account error v2', JSON.stringify(err))
            Toast.show({
              type: 'error',
              text1: t('Settings.DeleteAccount.error'),
              position: 'bottom',
            })
          })
      })
  }

  return (
    <Modal visible={isOpen} transparent={true} animationType="fade">
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
      <View className="justify-center gap-10 flex-1 p-7">
        <Pressable onPress={onClose}>
          <BackArrow />
        </Pressable>
        <View className="p-7 bg-white shadow-xl border-0.5 border-neutral rounded-24px items-center">
          <EmergencyIcon />
          <Text className="text-center p-4 text-small36">
            {t('Settings.DeleteAccount.title')}
          </Text>

          <Divider />

          <Text
            className="p-4 text-center"
            variant={TextVariantTypes.DEFAULT_16}
          >
            {t('Settings.DeleteAccount.description')}
          </Text>
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {t('Settings.DeleteAccount.descriptionSure')}
          </Text>
        </View>

        <Pressable
          onPress={handleDeleteAccount}
          className="bg-red h-40px rounded-20px justify-center items-center"
        >
          {loading ? (
            <Spinner status="basic" />
          ) : (
            <Text variant={TextVariantTypes.WHITE_17}>
              {t('Settings.DeleteAccount.delete')}
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={onClose}
          className="bg-white border-0.5 border-neutral h-40px rounded-20px justify-center items-center"
        >
          <Text variant={TextVariantTypes.DEFAULT_17}>
            {t('Settings.DeleteAccount.cancel')}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
    </View>
    </Modal>
  )
}

export default DeleteAccountModal
