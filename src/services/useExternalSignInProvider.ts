import { useCallback } from 'react'
import { Alert, Linking, Platform } from 'react-native'
import * as WebBrowser from 'expo-web-browser'
import { useTranslation } from 'react-i18next'
import {
  AuthorizationType,
  socialAuthorizationConfigProviders,
} from '@/services/SocialAuthorizationConfigProviders'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import { apolloClient } from '@/apollo/client'
import { GET_USER_DETAILS, GetUser } from '@/apollo/queries/profile.schema'
import { UserRole } from '@config/model/userRole'
import { router } from 'expo-router'
import { useUserStore } from '@store/user'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import { useNotifications } from '@/services/notification'

const getDeepLink = (path = '') => {
  const scheme = 'houstrac'
  const prefix =
    Platform.OS === 'android' ? `${scheme}://login` : `${scheme}://`
  return prefix
}

export default function useExternalProvider(
  authorizationType: AuthorizationType,
) {
  const { t } = useTranslation()
  const setUser = useUserStore((state) => state.setUser)
  const { getOwnCompanyState } = useCompanyDetails()
  const { setup } = useNotifications()

  const getUrlProvider = useCallback(() => {
    switch (authorizationType) {
      case AuthorizationType.facebook:
        return socialAuthorizationConfigProviders.facebookUrl
      case AuthorizationType.google:
        return socialAuthorizationConfigProviders.googleUrl
      default:
        return ''
    }
  }, [authorizationType])

  const takeTokenAndLoginUser = useCallback(
    async (response) => {
      console.log('takeTokenAndLoginUser', response)
      if (response.type === 'cancel') {
        console.log('Authentication was canceled')
        return
      }
      if (
        response.url.includes(socialAuthorizationConfigProviders.redirectUrlWithToken) &&
        response.url.includes('type=SUCCESS')
      ) {
        const [domain, params] = response.url.split('?')
        const [type, tokenParam] = params.split('&')
        const token = tokenParam.split('token=')[1].split('=endtoken')[0]
        console.log('user token:', token)
        try {
          await SecureStore.setItemAsync(Config.TOKEN_KEY, token)
          const userDetails = await apolloClient.query<GetUser>({
            query: GET_USER_DETAILS,
          })
          console.log('userDetails', userDetails)
          const user = userDetails.data.whoAmI
          setUser(user)
          getOwnCompanyState()
          setup()
          if (user.role === UserRole.NEW_USER) {
            router.replace('/register/accountType')
          } else {
            router.replace('/overview')
          }
        } catch (error) {
          console.error('external provider error', JSON.stringify(error))
          Alert.alert(t('signUp.wrongRegisterInternalError'))
        }
      }
    },
    [authorizationType],
  )

  const loginWithProvider = useCallback(async () => {
    try {
      const deepLink = getDeepLink('callback')
      const url = getUrlProvider()
      const result = await WebBrowser.openAuthSessionAsync(url, deepLink)
      takeTokenAndLoginUser(result)
    } catch (error) {
      console.error('external provider error', error)
      Alert.alert(t('signUp.wrongRegisterInternalError'))
    }
  }, [authorizationType, getUrlProvider, takeTokenAndLoginUser])

  return loginWithProvider
}