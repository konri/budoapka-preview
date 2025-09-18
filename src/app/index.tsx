import '../global.css'
import HelloViewContent from '@components/HelloScreen/HelloViewContent'
import { useFonts } from 'expo-font'
import { getLocales } from 'expo-localization'
import { Jost_500Medium_Italic } from '@expo-google-fonts/jost'
import {
  OpenSans_400Regular,
  OpenSans_700Bold,
} from '@expo-google-fonts/open-sans'
import '../translations'
import { useCallback, useEffect } from 'react'
import i18n from 'i18next'
import { isLanguageSupported } from '@constants/supportedLanguages'
import { useUserStore } from '@store/user'
import Purchases from 'react-native-purchases'
import { Platform } from 'react-native'
import { Config } from '@config/appConfig'

export default function HelloScreen() {
  const [fontsLoaded] = useFonts({
    Jost_500Medium_Italic,
    OpenSans_400Regular,
    OpenSans_700Bold,
  })
  const language = useUserStore((state) => state.language)

  const registerPurchases = useCallback(() => {
    Purchases.setDebugLogsEnabled(true)
    const options = {
      apiKey:
        Platform.OS === 'ios'
          ? Config.PURCHASE_API_KEY_IOS
          : Config.PURCHASE_API_KEY_ANDROID,
      appUserID: null, // or provide a specific user ID if needed
      observerMode: false, // or true if you are using observer mode
      userDefaultsSuiteName: null, // or provide a specific suite name if needed
      usesStoreKit2IfAvailable: false, // or true if you want to use StoreKit 2 if available
      dangerousSettings: null, // or provide specific dangerous settings if needed
    }
    Purchases.configure(options)
  }, [])

  useEffect(() => {
    registerPurchases()
  }, [])

  useEffect(() => {
    console.log('pkb734, language', language)
    if (language) {
      void i18n
        .changeLanguage(language.toLowerCase())
        .then((res) => {
          console.log('changed language to', language, res)
        })
        .catch((err) => {
          console.error('failed to change language to', language, err)
        })
    } else {
      const deviceLanguage = getLocales()[0].languageCode?.toUpperCase() || 'EN'
      console.log('pkb734, deviceLanguage', deviceLanguage, getLocales())
      const languageToSet = isLanguageSupported(deviceLanguage)
        ? deviceLanguage
        : 'EN'
      console.log('language to set', languageToSet)
      i18n
        .changeLanguage(languageToSet.toLowerCase())
        .then((res) => {
          console.log('changed language to', languageToSet, res)
        })
        .catch((err) => {
          console.error('failed to change language to', languageToSet, err)
        })
    }
  }, [language])

  if (!fontsLoaded) {
    return null
  }

  return <HelloViewContent />
}
