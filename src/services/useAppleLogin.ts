import { appleAuth } from '@invertase/react-native-apple-authentication'
import { useTranslation } from 'react-i18next'
import { Alert } from 'react-native'
import { useCallback } from 'react'
import api from '@/services'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import { apolloClient } from '@/apollo/client'
import { GET_USER_DETAILS, GetUser } from '@/apollo/queries/profile.schema'
import { UserRole } from '@config/model/userRole'
import { router } from 'expo-router'
import { useUserStore } from '@store/user'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import { useNotifications } from '@/services/notification'

export default function useAppleProvider() {
  const { t } = useTranslation()
  const setUser = useUserStore((state) => state.setUser)
  const { getOwnCompanyState } = useCompanyDetails()
  const { setup } = useNotifications()

  const loginWithAppleProvider = useCallback(async () => {
    try {
      console.log('start apple')
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      })
      console.log('appleAuthRequestResponse', appleAuthRequestResponse)
      const credentialState = await appleAuth.getCredentialStateForUser(
        appleAuthRequestResponse.user,
      )
      if (credentialState === appleAuth.State.AUTHORIZED) {
        const {
          user: userId,
          email,
          fullName,
          identityToken,
        } = appleAuthRequestResponse
        const { familyName, givenName } = fullName
        const appleProfile = {
          id: userId,
          provider: 'apple',
          displayName: `${givenName} ${familyName}`,
          name: fullName,
          emails:
            email && email != null
              ? [{ value: email }]
              : [{ value: `${userId}@no-email-provided.com` }],
        }

        const response = await api.post<{ token: string, user: any }>(
          'authorization/login/apple',
          {
            profile: appleProfile,
            identityToken,
          },
        )
        const { token, user } = response.data
        console.log('apple login: ', response.data)
        await SecureStore.setItemAsync(Config.TOKEN_KEY, token)
        setUser(user)
        getOwnCompanyState()
        setTimeout(setup, 5000)
        if (user.role === UserRole.NEW_USER) {
          router.replace('/register/accountType')
        } else {
          router.replace('/overview')
        }
      } else {
        Alert.alert(t('signUp.appleInterrupted'))
      }
    } catch (error) {
      console.error('apple login error', JSON.stringify(error))
      Alert.alert(t('signUp.appleInterrupted'))
    }
  }, [t])

  return loginWithAppleProvider
}
