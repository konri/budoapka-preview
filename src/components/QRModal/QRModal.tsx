import React, { useState } from 'react'
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  View,
} from 'react-native'
import CloseIcon from '@assets/icons/closeIcon.svg'
import CopyIcon from '@assets/icons/copy_white.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import QRCode from 'react-native-qrcode-svg'
import ShareAccountIcon from '@assets/icons/shareAccountIcon.svg'
import { useUserStore } from '@store/user'
import { useAppStore } from '@store/app'
import * as Clipboard from 'expo-clipboard'
import Toast, { BaseToast } from 'react-native-toast-message'
import Colors from '@constants/colors'
import { isMobile } from '@/services/mobile.service'

const QRModal = () => {
  const accountId = useUserStore((state) => state.id)
  const isQRModalOpen = useAppStore((state) => state.isQRModalOpen)
  const setIsQRModalOpen = useAppStore((state) => state.setIsQRModalOpen)
  const { t } = useTranslation()

  const [modalWidth, setModalWidth] = useState(0)

  const copyToClipboard = () => {
    Clipboard.setStringAsync(accountId || '').then(() => {
      Toast.show({
        type: 'success',
        text1: t('DrawerMenu.copiedInfo'),
        position: 'bottom',
      })
    })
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

  return (
    <Modal
      animationType={'slide'}
      transparent
      visible={isQRModalOpen}
      className="w-full h-full flex justify-center items-center backdrop-blur-sm"
    >
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}
      >
        <View className="w-full px-[24px] lg:w-[600px] lg:px-0 items-center bg-mainBg rounded-[8px] border border-neutral mt-7">
          <View className="w-full">
            <View className="w-full items-end p-4">
              <Pressable onPress={() => setIsQRModalOpen(false)}>
                <CloseIcon />
              </Pressable>
            </View>

            <View className="w-full justify-center items-center px-4 gap-y-4 mt-4">
              <Text variant={TextVariantTypes.DEFAULT_18}>
                {t('DrawerMenu.accountOrQR')}
              </Text>
              <Pressable
                onPress={copyToClipboard}
                className="w-full h-[78px] px-2.5  bg-[#ffb053] rounded-[20px] shadow-[4px_4px_8px_0px_rgba(0,0,0,0.03)] flex flex-row justify-between items-center overflow-hidden"
              >
                <View className="w-4/5">
                  <Text variant={TextVariantTypes.WHITE_17}>{accountId}</Text>
                </View>
                <View className="w-1/5 items-end justify-center">
                  <CopyIcon style={{ width: 24, height: 24 }} />
                </View>
              </Pressable>
            </View>
          </View>

          <View className="justify-center my-8">
            <QRCode
              value={accountId || ''}
              size={200}
            />
          </View>

          <View className="justify-around gap-5 items-center p-10">
            <Pressable
              onPress={() =>
                shareText(`${t('DrawerMenu.shareIDMessage')} ${accountId}`)
              }
              className="items-center"
            >
              <View className="w-[32px] h-[32px] justify-center items-center">
                <ShareAccountIcon width={32} />
              </View>
              <Text variant={TextVariantTypes.DEFAULT_16}>
                {t('DrawerMenu.shareAccountId')}
              </Text>
            </Pressable>
          </View>
        </View>
        <Toast
          config={{
            notification: (props) => (
              <BaseToast
                {...props}
                style={{
                  borderLeftColor: Colors.mainAccent,
                  borderLeftWidth: 5,
                }}
                contentContainerStyle={{ paddingHorizontal: 15 }}
                text1Style={{
                  fontSize: 15,
                  fontWeight: '400',
                }}
                text2NumberOfLines={3}
              />
            ),
          }}
          topOffset={70}
        />
          </ScrollView>
      </SafeAreaView>
      </View>
    </Modal>
  )
}

export default QRModal
