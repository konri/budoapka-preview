import { ApolloProvider, useQuery } from '@apollo/client'
import DrawerServiceProvider, {
  useDrawerServiceContext,
} from '@components/DrawerService/DrawerServiceProvider'
import { Header } from '@components/Header'
import HelloViewContent from '@components/HelloScreen/HelloViewContent'
import NotificationProvider from '@components/Notifications/NotificationProvider'
import Colors from '@constants/colors'
import { isLanguageSupported } from '@constants/supportedLanguages'
import * as eva from '@eva-design/eva'
import { ActionSheetProvider } from '@expo/react-native-action-sheet'
import { Jost_500Medium_Italic } from '@expo-google-fonts/jost'
import {
  OpenSans_400Regular,
  OpenSans_700Bold,
} from '@expo-google-fonts/open-sans'
import { useUserStore } from '@store/user'
import { ApplicationProvider } from '@ui-kitten/components'
import { useFonts } from 'expo-font'
import { getLocales } from 'expo-localization'
import { Stack } from 'expo-router'
import i18n from 'i18next'
import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Toast, { BaseToast } from 'react-native-toast-message'

import { apolloClient } from '@/apollo/client'
import { SafeAreaView } from 'react-native-safe-area-context'

import AppTitleAnimation from '@components/HelloScreen/AppTitleAnimation'
import { useAppStore } from '@store/app'
import QRScanner from '@components/Members/QRScanner'
import CameraComponent from '@components/shared/CameraComponent'
import ActionServiceProvider from '@/components/ActionService/ActionServiceProvider'

const SafeAreaApp = () => {
  const { drawerOpen } = useDrawerServiceContext()
  const { t } = useTranslation()
  const isQRScannerOpen = useAppStore((state) => state.isQRScannerOpen)
  const isCameraOpen = useAppStore((state) => state.isCameraOpen)
  const colorSafeArea = drawerOpen ? 'bg-black' : 'bg-mainBg'
  return (
    <>
      {isQRScannerOpen && <QRScanner />}
      {isCameraOpen && <CameraComponent />}
      <SafeAreaView
        edges={['top']}
        className={`flex-1 ${colorSafeArea}`}
      >
        <Header />
        <ActionSheetProvider>
          <NotificationProvider>
            <Stack
              screenOptions={{
                contentStyle: { flex: 1 }, // Use only flex: 1, remove height: '100%'
              }}
            >
              <Stack.Screen
                name="index"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="login/index"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="oauth/index"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="register/index"
                options={{
                  headerShown: false,
                  animationDuration: 500,
                }}
              />
              <Stack.Screen
                name="register/accountType/index"
                options={{
                  headerShown: false,
                  animationDuration: 500,
                }}
              />
              <Stack.Screen
                name="share/[id]"
                options={{
                  headerShown: false,
                  animationDuration: 500,
                }}
              />
              <Stack.Screen
                name="invitation/[id]"
                options={{
                  headerShown: false,
                  animationDuration: 500,
                }}
              />
              <Stack.Screen
                name="login/forgot/index"
                options={{
                  headerTintColor: Colors.mainFont,
                  headerBackTitle: t('Hello.logIn'),
                  title: '',
                  headerShadowVisible: false,
                  headerStyle: {
                    backgroundColor: Colors.mainBg,
                  },
                }}
              />
              <Stack.Screen
                name="register/accountType/companyOwner"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="(withDrawer)"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="(withoutDrawer)"
                options={{
                  headerShown: false,
                }}
              />
              <Stack.Screen
                name="register/otp/index"
                options={{
                  headerShown: false,
                  animationDuration: 500,
                }}
              />
            </Stack>
          </NotificationProvider>
        </ActionSheetProvider>
      </SafeAreaView>
    </>
  )
}

const Layout = () => {
  const [fontsLoaded] = useFonts({
    Jost_500Medium_Italic,
    OpenSans_400Regular,
    OpenSans_700Bold,
  })
  const language = useUserStore((state) => state.language)

  useEffect(() => {
    if (language) {
      i18n
        .changeLanguage(language.toLowerCase())
        .then((res) => {
          console.log('changed language to', language, res)
        })
        .catch((err) => {
          console.error('failed to change language to', language, err)
        })
    } else {
      console.log('no language')
      const deviceLanguage =
        getLocales()?.[0]?.languageCode?.toUpperCase() || 'EN'
      const languageToSet = isLanguageSupported(deviceLanguage)
        ? deviceLanguage
        : 'EN'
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
  return (
    <>
      <AppTitleAnimation />
      <ApolloProvider client={apolloClient}>
        <ApplicationProvider {...eva} theme={eva.light}>
          <ActionServiceProvider>
            <DrawerServiceProvider>
              <SafeAreaApp />
            </DrawerServiceProvider>
          </ActionServiceProvider>
        </ApplicationProvider>
      </ApolloProvider>
      <Toast
        config={{
          notification: (props) => (
            <BaseToast
              {...props}
              style={{ borderLeftColor: Colors.mainAccent, borderLeftWidth: 5 }}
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
    </>
  )
}

export default Layout
