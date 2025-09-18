import React, { useCallback, useMemo, useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
  TextInput,
} from 'react-native'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import { Link, router } from 'expo-router'
import GoogleButtonIcon from '@assets/icons/googleButton.svg'
import AppleButtonIcon from '@assets/icons/appleButton.svg'
import { SocialType } from '@constants/socialType'
import Colors from '@constants/colors'
import Title from '@components/shared/Title'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@ui-kitten/components'
import { useUserStore } from '@store/user'
import { login } from '@/services/user/login'
import { UserRole } from '@/config/model/userRole'
import Toast from 'react-native-toast-message'
import { useAppStore } from '@store/app'
import { useNotifications } from '@/services/notification'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import useAppleProvider from '@/services/useAppleLogin'
import useExternalProvider from '@/services/useExternalSignInProvider'
import { AuthorizationType } from '@/services/SocialAuthorizationConfigProviders'
import InputWithLabel from '@components/shared/InputWithLabel'
import { SafeAreaView } from 'react-native-safe-area-context'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

const LoginScreen = () => {
  const { t } = useTranslation()

  const setUser = useUserStore((state) => state.setUser)
  const setShouldShowLoginAnimation = useAppStore(
    (state) => state.setShouldShowLoginAnimation,
  )
  const { getOwnCompanyState } = useCompanyDetails()
  const [email, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoginLoading, setIsLoginLoading] = useState(false)
  const { setup } = useNotifications()
  const appleLogin = useAppleProvider()
  const googleLogin = useExternalProvider(AuthorizationType.google)

  const isLoginButtonDisabled = useMemo(
    () => !email || !password,
    [email, password],
  )

  const handleLogin = useCallback(() => {
    setIsLoginLoading(true)
    login(email, password)
      .then((loginResponse) => {
        const { user } = loginResponse
        setIsLoginLoading(false)
        setUser(user)
        getOwnCompanyState()
        setShouldShowLoginAnimation(true)
        setup()
        if (!user.isActive) {
          router.replace('/register/otp')
          return;
        }
        if (user.role === UserRole.NEW_USER) {
          router.replace('/register/accountType')
        } else {
          router.replace('/overview')
        }
      })
      .catch(() => {
        setIsLoginLoading(false)
        Toast.show({
          type: 'error',
          text1: t('LogIn.error.wrongLoginTitle'),
          text2: t('LogIn.error.wrongLoginContent'),
          position: 'bottom',
        })
      })
  }, [email, password, t])

  const handleRegisterButtonPress = useCallback(() => {
    router.push('/register/')
  }, [])

  const renderSocialRegisterButton = useCallback((socialType: SocialType) => {
    switch (socialType) {
      case SocialType.Apple:
        return (
          <Pressable onPress={() => appleLogin()}>
            <AppleButtonIcon />
          </Pressable>
        )
      case SocialType.Google:
        return (
          <Pressable onPress={() => googleLogin()}>
            <GoogleButtonIcon />
          </Pressable>
        )
      default:
        return <></>
    }
  }, [])

  const passwordRef = useRef<TextInput>(null)

  return (
    <SafeAreaView className="flex-1" edges={['left', 'right', 'bottom']}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 120 : 20}
    >
          <KeyboardAwareScrollView extraHeight={-200} extraScrollHeight={-250}>
            <View className="px-2">
              <View className=" justify-end">
                <Title numberOfLines={2}>{t('LogIn.welcomeBack')}</Title>
                <Text variant={TextVariantTypes.DEFAULT_17}>
                  {t('LogIn.signIn')}
                </Text>
              </View>

              <View className="flex-5 pb-5% justify-around">
                <InputWithLabel
                  inputLabel={t('LogIn.email')}
                  autoComplete={'email'}
                  value={email}
                  handleValueChange={setUsername}
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />

                <InputWithLabel
                  inputLabel={t('LogIn.password')}
                  isPassword
                  secureTextEntry
                  value={password}
                  handleValueChange={setPassword}
                  ref={passwordRef}
                  returnKeyType="done"
                />

                <Link href={'/login/forgot'}>
                  <Text variant={TextVariantTypes.MAIN_ACCENT_16}>
                    {t('LogIn.forgot')}
                  </Text>
                </Link>
              </View>

              <View className="border-t-2 border-t-inactive items-center justify-evenly">
                <View className="flex-row justify-between w-full pt-4">
                  <Text variant={TextVariantTypes.DEFAULT_16}>
                    {t('LogIn.notRegistered')}
                  </Text>
                  <Pressable onPress={handleRegisterButtonPress}>
                    <Text variant={TextVariantTypes.MAIN_ACCENT_16}>
                      {t('LogIn.createAccount')}
                    </Text>
                  </Pressable>
                </View>
                <View className="pt-5% w-full justify-center items-center">
                  <Text variant={TextVariantTypes.DEFAULT_16} className="pb-4">
                    {t('LogIn.or')}
                  </Text>

                  <View className="gap-x-4 flex-row justify-between">
                    {renderSocialRegisterButton(SocialType.Google)}
                    {Platform.OS === 'ios' &&
                      renderSocialRegisterButton(SocialType.Apple)}
                  </View>
                </View>
              </View>
            </View>
          </KeyboardAwareScrollView>
            <Pressable
              className="bg-mainAccent mx-2 rounded-[8px] h-40px justify-center items-center"
              style={{
                backgroundColor: isLoginButtonDisabled
                  ? Colors.inactive
                  : Colors.mainAccent,
              }}
              disabled={isLoginButtonDisabled}
              onPress={handleLogin}
            >
              {isLoginLoading ? (
                <Spinner status="control" />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('LogIn.logIn')}
                </Text>
              )}
            </Pressable>
    </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default LoginScreen
