import React, { useCallback, useMemo, useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
  TextInput,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import { Link, useRouter } from 'expo-router'
import { CheckBox } from '@components/RegisterScreen/Checkbox'
import Colors from '@constants/colors'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import InputWithLabel from '@components/shared/InputWithLabel'
import { register, RegisterError } from '@/services/user/register'
import Toast from 'react-native-toast-message'
import { login } from '@/services/user/login'
import { getLocales } from 'expo-localization'
import { Spinner } from '@ui-kitten/components'
import { isEmailValid, isPasswordValid } from '@/services/user/validators'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { useUserStore } from '@store/user'
import { useAppStore } from '@store/app'
import HeaderNav from '@components/shared/HeaderNav'

const RegisterScreen = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const setUser = useUserStore((state) => state.setUser)
  const setShouldShowLoginAnimation = useAppStore(
    (state) => state.setShouldShowLoginAnimation,
  )

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const [firstName, setFirstName] = useState('')
  const [surname, setSurname] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [termsChecked, setTermsChecked] = useState(false)
  const [isRegisterLoading, setIsRegisterLoading] = useState(false)

  const canRegister = useMemo(() => {
    const isEmailCorrect = isEmailValid(email)
    const isPasswordCorrect =
      isPasswordValid(password) && password === confirmPassword
    return (
      firstName.trim() &&
      surname.trim() &&
      isEmailCorrect &&
      isPasswordCorrect &&
      termsChecked
    )
  }, [firstName, surname, email, password, confirmPassword, termsChecked])

  const handleRegister = useCallback(() => {
    const language = getLocales()[0].languageCode?.toUpperCase() || 'EN'
    setIsRegisterLoading(true)

    register(email, password, firstName, surname, language)
      .then(() => {
        login(email, password).then((data) => {
          setTimeout(() => {
            setFirstName('')
            setSurname('')
            setEmail('')
            setPassword('')
            setConfirmPassword('')
            setTermsChecked(false)
          }, 500)

          setUser(data.user)
          setShouldShowLoginAnimation(true)
          if (!data.user.isActive) {
            router.push('/register/otp')
          } else {
            router.push('/register/accountType')
          }
        })
      })
      .catch((error: any) => {
        console.log('eroor', JSON.stringify(error))
        const text1 = t('Register.wrongRegisterTitle')
        const text2 =
          error.response?.data?.err?.status === 400
            ? t('Register.wrongRegisterExistingEmail')
            : t('Register.wrongRegisterInternalError')
        Toast.show({
          type: 'error',
          text1,
          text2,
          position: 'bottom',
        })
      })
      .finally(() => {
        setIsRegisterLoading(false)
      })
  }, [firstName, surname, email, password, confirmPassword, termsChecked])

  const surnameRef = useRef<TextInput>(null)
  const emailRef = useRef<TextInput>(null)
  const passwordRef = useRef<TextInput>(null)
  const confirmPasswordRef = useRef<TextInput>(null)

  return (
    <SafeAreaView className="flex-1" edges={['left', 'right', 'bottom']}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 120 : 20}
    >
      <DismissKeyboardView>
          <KeyboardAwareScrollView extraHeight={-200} extraScrollHeight={-250}>
            <View className="w-full px-2">
              <HeaderNav
                label={t('Register.createAccount')}
                goBackCallback={goBack}
              />

              <InputWithLabel
                inputLabel={t('Register.name')}
                value={firstName}
                handleValueChange={setFirstName}
                showErrorMessage={firstName == ''}
                errorMessage={t('Register.errors.empty')}
                returnKeyType="next"
                onSubmitEditing={() => surnameRef.current?.focus()}
                autoComplete="name"
              />
              <InputWithLabel
                inputLabel={t('Register.surname')}
                value={surname}
                handleValueChange={setSurname}
                showErrorMessage={surname == ''}
                errorMessage={t('Register.errors.empty')}
                ref={surnameRef}
                returnKeyType="next"
                autoComplete="name-family"
                onSubmitEditing={() => emailRef.current?.focus()}
              />
              <InputWithLabel
                inputLabel={t('Register.eMail')}
                value={email}
                handleValueChange={setEmail}
                showErrorMessage={!isEmailValid(email)}
                errorMessage={t('Register.errors.emailWrongFormat')}
                ref={emailRef}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                autoComplete="email"
                autoCorrect={false}
                autoCapitalize="none"
                autoComplete="off"
              />
              <InputWithLabel
                inputLabel={t('Register.password')}
                value={password}
                handleValueChange={setPassword}
                isPassword
                showErrorMessage={!isPasswordValid(password)}
                errorMessage={t('Register.errors.passwordInvalid')}
                ref={passwordRef}
                returnKeyType="next"
                autoCorrect={false}
                autoCapitalize="none"
                textContentType="none"
                importantForAutofill="no"
                autoComplete="off"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
              />
              <InputWithLabel
                inputLabel={t('Register.confirmPassword')}
                value={confirmPassword}
                handleValueChange={setConfirmPassword}
                isPassword
                showErrorMessage={
                  !(isPasswordValid(password) && password === confirmPassword)
                }
                errorMessage={t('Register.errors.passwordNotMatch')}
                ref={confirmPasswordRef}
                returnKeyType="done"
                autoCorrect={false}
                autoCapitalize="none"
                textContentType="none"
                importantForAutofill="no"
                autoComplete="off"
              />

              <Pressable
                className="flex-row items-center my-4"
                onPress={() => setTermsChecked(!termsChecked)}
              >
                <CheckBox checked={termsChecked} />
                <Text
                  variant={TextVariantTypes.INPUT_LABEL_14}
                  className="px-3"
                >
                  {t('Register.terms')}
                </Text>
              </Pressable>
              <View className="flex-row justify-between items-center border-t-2 border-inactive h-10%">
                <Text variant={TextVariantTypes.DEFAULT_16}>
                  {t('Register.alreadyRegistered')}
                </Text>
                <Link href={'/login'}>
                  <Text variant={TextVariantTypes.MAIN_ACCENT_16}>
                    {t('Register.logIn')}
                  </Text>
                </Link>
              </View>
            </View>
          </KeyboardAwareScrollView>
          <View className={`px-7 ${Platform.OS === 'android' ? 'py-7' : ''}`}>
            <Pressable
              className="bg-mainAccent rounded-[8px] h-40px justify-center items-center"
              disabled={!canRegister}
              style={{
                backgroundColor: canRegister
                  ? Colors.mainAccent
                  : Colors.inactive,
              }}
              onPress={() => handleRegister()}
            >
              <Text variant={TextVariantTypes.WHITE_17}>
                {isRegisterLoading ? (
                  <Spinner status={'control'} />
                ) : (
                  t('Register.createAccount')
                )}
              </Text>
            </Pressable>
          </View>
      </DismissKeyboardView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default RegisterScreen
