import React, { useCallback, useEffect, useState, useRef } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
  Keyboard,
  Animated,
} from 'react-native'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import { useTranslation } from 'react-i18next'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Colors from '@constants/colors'
import { Spinner } from '@ui-kitten/components'
import { forgotPassword } from '@/services/user/forgotPassword'
import { isEmailValid } from '@/services/user/validators'
import { useSegments } from 'expo-router'
import Title from '@components/shared/Title'
import { SafeAreaView } from 'react-native-safe-area-context'

const ForgotScreen = () => {
  const { t } = useTranslation()
  const segments = useSegments()

  const [email, setEmail] = useState('')
  const [isButtonLoading, setIsButtonLoading] = useState(false)
  const [isPasswordReset, setIsPasswordReset] = useState(false)
  const [keyboardVisible, setKeyboardVisible] = useState(false)
  const buttonBottom = useRef(new Animated.Value(0)).current

  const isButtonDisabled = !email || !isEmailValid(email)

  const handleReset = useCallback(() => {
    setIsButtonLoading(true)
    forgotPassword(email)
      .then(() => {
        setIsPasswordReset(true)
      })
      .finally(() => {
        setIsPasswordReset(true)
        setIsButtonLoading(false)
      })
  }, [email])

  useEffect(() => {
    setIsPasswordReset(false)
  }, [segments])

  return (
    <SafeAreaView className="flex-1" edges={['top', 'left', 'right', 'bottom']}>
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 150 : 20}
    >
      <DismissKeyboardView>
        <View className="flex-1 justify-between">
            {isPasswordReset ? (
              <View className="w-screen px-4">
                <Title size="text-small36">{t('LogIn.Forgot.done')}</Title>
                <Text variant={TextVariantTypes.DEFAULT_14}>
                  {t('LogIn.Forgot.checkMail')}
                </Text>
              </View>
            ) : (
              <View className="w-screen px-4">
                <Title size="text-small36">{t('LogIn.Forgot.header')}</Title>
                <Text variant={TextVariantTypes.DEFAULT_14}>
                  {t('LogIn.Forgot.description')}
                </Text>

                  <InputWithLabel
                    inputLabel={t('LogIn.email')}
                    value={email}
                    handleValueChange={setEmail}
                    showErrorMessage={!isEmailValid(email)}
                    errorMessage={t('Register.errors.emailWrongFormat')}
                  />
              </View>
            )}
          {!isPasswordReset && (
            <Animated.View style={{ paddingBottom: buttonBottom }}>
              <View className="px-2 py-7">
                <Pressable
                  className="bg-mainAccent rounded-[8px] h-40px justify-center items-center  mt-3"
                  style={{
                    backgroundColor: isButtonDisabled
                      ? Colors.inactive
                      : Colors.mainAccent,
                  }}
                  disabled={isButtonDisabled}
                  onPress={handleReset}
                >
                  {isButtonLoading ? (
                    <Spinner status="control" />
                  ) : (
                    <Text variant={TextVariantTypes.WHITE_17}>
                      {t('LogIn.Forgot.reset')}
                    </Text>
                  )}
                </Pressable>
              </View>
            </Animated.View>
          )}
        </View>
      </DismissKeyboardView>
    </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default ForgotScreen
