import React, { useCallback, useState } from 'react'
import { Pressable, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Colors from '@constants/colors'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import { useTranslation } from 'react-i18next'
import InputWithLabel from '@components/shared/InputWithLabel'
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'

import { useRouter } from 'expo-router'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import { ENTERPRISE_FORM_REQUEST } from '@/apollo/queries/subscription.schema'
import { SuccessModalType } from '@app/(withoutDrawer)/successModal'
import HeaderNav from '@components/shared/HeaderNav'

const EnterpriseForm = () => {
  const { t } = useTranslation()
  const router = useRouter()

  const [sendRequestForEnterprise, { loading }] = useMutation(
    ENTERPRISE_FORM_REQUEST,
  )

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const [name, setName] = useState('')
  const [surname, setSurname] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [amountProjects, setAmountProjects] = useState('')
  const [amountUsers, setAmountUsers] = useState('')
  const [message, setMessage] = useState('')

  const canRegister = name && surname && company && email

  const handleRegister = useCallback(() => {
    router.push({
      pathname: '/successModal',
      params: { canGoBack: true, type: SuccessModalType.enterpriseForm },
    })
    sendRequestForEnterprise({
      variables: {
        name,
        surname,
        company,
        email,
        mobile,
        amountProjects: parseInt(amountProjects) || 0,
        amountUsers: parseInt(amountUsers) || 0,
        message,
      },
    })
      .then(() => {
        router.push('/overview')
      })
      .catch((error) => {
        console.error('Error', error)
      })
  }, [
    name,
    amountProjects,
    surname,
    company,
    email,
    mobile,
    amountUsers,
    message,
  ])

  return (
    <DismissKeyboardView>
      <View className="flex-1 w-full max-h-1000px max-w-3xl">
        <SafeAreaView className="flex-1" edges={['right', 'top', 'left']}>
          <View className="px-7">
            <HeaderNav label="" goBackCallback={goBack} />
          </View>
          <KeyboardAwareScrollView className="px-8%">
            <Text
              variant={TextVariantTypes.DEFAULT_17}
              className="text-center m-4"
            >
              {t('SubscriptionEnterpriseForm.title')}
            </Text>

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.name')}
              value={name}
              handleValueChange={setName}
              required
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.surname')}
              value={surname}
              handleValueChange={setSurname}
              required
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.company')}
              value={company}
              handleValueChange={setCompany}
              required
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.email')}
              value={email}
              handleValueChange={setEmail}
              required
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.mobile')}
              value={mobile}
              handleValueChange={setMobile}
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.amountProjects')}
              value={amountProjects}
              handleValueChange={setAmountProjects}
              isNumeric
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.amountUsers')}
              value={amountUsers}
              handleValueChange={setAmountUsers}
              isNumeric
            />

            <InputWithLabel
              inputLabel={t('SubscriptionEnterpriseForm.message')}
              value={message}
              handleValueChange={setMessage}
              isMultiline
              placeholder={t('SubscriptionEnterpriseForm.messagePlaceholder')}
            />

            <Pressable
              className="bg-mainAccent rounded-[8px] h-40px justify-center items-center mt-4"
              disabled={!canRegister}
              style={{
                backgroundColor: canRegister
                  ? Colors.mainAccent
                  : Colors.inactive,
              }}
              onPress={() => handleRegister()}
            >
              <Text variant={TextVariantTypes.WHITE_17}>
                {loading ? (
                  <Spinner status="control" />
                ) : (
                  t('SubscriptionEnterpriseForm.button')
                )}
              </Text>
            </Pressable>
            <View className="h-10" />
          </KeyboardAwareScrollView>
        </SafeAreaView>
      </View>
    </DismissKeyboardView>
  )
}

export default EnterpriseForm
