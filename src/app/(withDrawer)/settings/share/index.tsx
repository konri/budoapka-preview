import { SafeAreaView, Share } from 'react-native'
import { useTranslation } from 'react-i18next'
import React, { useCallback } from 'react'
import Button from "@components/Button/Button";

const ShareScreen = () => {
  const { t } = useTranslation()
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
    <SafeAreaView className="px-4 flex-1">
      <Button text={t('Settings.shareApp')} onPress={() => shareText(t('Settings.shareAppMessage'))} />
    </SafeAreaView>
  )
}

export default ShareScreen
