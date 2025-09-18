import React, { useEffect, useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  View,
  StyleSheet,
  TextInput,
  Platform,
  Button,
} from 'react-native'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import { SafeAreaView } from 'react-native-safe-area-context'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import HeaderNav from '@components/shared/HeaderNav'
import { useRouter } from 'expo-router'
import { useMutation } from '@apollo/client'
import { ACTIVATE_OTP, GENERATE_OTP } from '@/apollo/queries/otp.schema'

const OTPScreen = () => {
  const { t } = useTranslation()
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const inputs = useRef<Array<TextInput | null>>([])
  const router = useRouter()
  const [seconds, setSeconds] = useState(90)
  const timerId = useRef<NodeJS.Timeout | null>(null)
  const [error, setError] = useState(false)
  const [generateOtp] = useMutation(GENERATE_OTP)
  const [activateWithOTP] = useMutation(ACTIVATE_OTP)
  const hiddenInputRef = useRef<TextInput | null>(null)

  useEffect(() => {
    resetCountdown()
  }, [])

  useEffect(() => {
    const otpString = otp.join('')
    if (otpString.trim().length === 6) {
      activateWithOTP({ variables: { otp: otpString } })
          .then((res) => {
            if (res.data?.activateWithOTP) {
              router.push('/register/accountType')
            } else {
              setError(true)
            }
          })
          .catch((err) => {
            console.error(err);
            setError(true)
          })
    }
    setError(false)
  }, [otp])

  const startCountdown = () => {
    if (timerId.current) {
      clearInterval(timerId.current)
    }
    setSeconds(90)
    timerId.current = setInterval(() => {
      setSeconds((prevSeconds) => {
        if (prevSeconds <= 1) {
          clearInterval(timerId.current!)
          return 0
        }
        return prevSeconds - 1
      })
    }, 1000)
  }

  const resetCountdown = () => {
    generateOtp().then(() => {
      startCountdown()
    })
  }

  const handleChange = (text: string, index: number) => {
    if (text.length === 6) {
      const newOtp = text.split('')
      setOtp(newOtp)
      inputs.current.forEach((input, idx) => {
        if (input) {
          input.setNativeProps({ text: newOtp[idx] })
        }
      })
    } else {
      const newOtp = [...otp]
      newOtp[index] = text
      setOtp(newOtp)

      if (text && index < 5) {
        inputs.current[index + 1]?.focus()
      }
    }
  }

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && index > 0 && !otp[index]) {
      inputs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: any) => {
    const paste = e.nativeEvent.text
    if (paste.length === 6) {
      const newOtp = paste.split('')
      setOtp(newOtp)
      inputs.current.forEach((input, index) => {
        if (input) {
          input.setNativeProps({ text: newOtp[index] })
        }
      })
    }
  }

  return (
      <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 20}
      >
        <DismissKeyboardView>
          <SafeAreaView
              className="flex-1 bg-mainBg"
              edges={['right', 'top', 'left', 'bottom']}
          >
            <KeyboardAwareScrollView extraHeight={-200} extraScrollHeight={-250}>
              <View className="px-8%">
                <HeaderNav
                    label={t('otp.title')}
                    goBackCallback={() => router.replace('/register')}
                />
                <Text variant={TextVariantTypes.DEFAULT_17}>
                  {t('otp.description')}
                </Text>

                <View className="flex w-full flex-row pt-10% pb-5% justify-between">
                  {otp.map((digit, index) => (
                      <TextInput
                          key={index}
                          ref={(ref) => (inputs.current[index] = ref)}
                          style={[styles.input, error ? styles.inputError : {}]}
                          keyboardType="numeric"
                          // maxLength={1}
                          value={digit}
                          onChangeText={(text) => handleChange(text, index)}
                          onKeyPress={(e) => handleKeyPress(e, index)}
                          autoFocus={index === 0}
                      />
                  ))}
                </View>
                <TextInput
                    ref={hiddenInputRef}
                    style={styles.hiddenInput}
                    onChangeText={handlePaste}
                    autoFocus
                />
                {error && (
                    <Text variant={TextVariantTypes.ERROR_14}>
                      {t('otp.error')}
                    </Text>
                )}
                <Text variant={TextVariantTypes.DEFAULT_17}>
                  {t(seconds ? 'otp.resendLabel' : 'otp.resendLabelNow', {
                    seconds,
                  })}
                </Text>
                <Button
                    disabled={seconds != 0}
                    title={t('otp.resend')}
                    onPress={resetCountdown}
                />
              </View>
            </KeyboardAwareScrollView>
          </SafeAreaView>
        </DismissKeyboardView>
      </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    marginBottom: 20,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
  },
  input: {
    width: 40,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    fontSize: 20,
    textAlign: 'center',
  },
  inputError: {
    borderColor: 'red',
    borderWidth: 1,
  },
  hiddenInput: {
    position: 'absolute',
    width: 0,
    height: 0,
    opacity: 0,
  },
})

export default OTPScreen