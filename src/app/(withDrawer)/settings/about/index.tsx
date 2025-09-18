import { SafeAreaView, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import React, { useCallback } from 'react'
import HeaderNav from '../../../../components/shared/HeaderNav'

const About = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])
  return (
    <SafeAreaView>
      <View className="px-7">
        <HeaderNav label={t('Settings.about')} goBackCallback={goBack} />
      </View>
    </SafeAreaView>
  )
}

export default About
