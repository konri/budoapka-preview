import { useMutation } from '@apollo/client'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, SafeAreaView, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { RENEW_SUBSCRIPTION_REQUEST } from '@/apollo/queries/subscription.schema'
import { isEmailValid } from '@/services/user/validators'

const ContactCompanySubscription = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const { companyName, logoPath, companyId, projectId } = useLocalSearchParams<{
    companyName?: string
    logoPath?: string
    companyId: string
    projectId: string
  }>()

  const [sendRenewSubscriptionRequest, { loading }] = useMutation(RENEW_SUBSCRIPTION_REQUEST)

  const [email, setEmail] = useState('')
  const [description, setDescription] = useState('')

  const canSend = email && isEmailValid(email) && description

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const handleSend = useCallback(() => {
    console.log(
      'Sending renew subscription request, email:',
      email,
      'description:',
      description,
      companyId,
      projectId,
      companyName
    )
    sendRenewSubscriptionRequest({
      variables: {
        projectId,
        companyId,
        message: description,
        email,
      },
    })
      .then(() => {
        setEmail('')
        setDescription('')

        Toast.show({
          type: 'success',
          text1: t('ContactCompanySubscription.success'),
          position: 'bottom',
        })
        goBack()
      })
      .catch((err) => {
        console.error('Error sending renew subscription request', JSON.stringify(err))
        Toast.show({
          type: 'error',
          text1: t('ContactCompanySubscription.error'),
          position: 'bottom',
        })
      })
  }, [email, description, projectId, companyId])

  return (
    <View className="flex w-full items-center">
    <View className="m-7 w-full rounded-[8px] bg-mainBg px-2 py-3 lg:w-[600px] lg:px-0 ">
      <HeaderNav label={t('ContactCompanySubscription.contactUs')} goBackCallback={goBack} />
      <View className="border-0.5 overflow-hidden rounded-[8px] border-neutral bg-white p-4">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t('ContactCompanySubscription.description', { name: companyName })}
        </Text>
        {logoPath && (
          <View className="mt-2 flex items-center">
            <img src={logoPath} alt={companyName} className="h-40px w-auto rounded-[8px]" />
          </View>
        )}
      </View>

      <InputWithLabel
        inputLabel={t('ContactCompanySubscription.email')}
        value={email}
        handleValueChange={setEmail}
        showErrorMessage={!!email && !isEmailValid(email)}
        errorMessage={t('Register.errors.emailWrongFormat')}
      />
      <InputWithLabel
        inputLabel={t('ContactCompanySubscription.message')}
        value={description}
        handleValueChange={setDescription}
        isMultiline
      />

      <Pressable
        disabled={!canSend}
        onPress={handleSend}
        style={{
          backgroundColor: canSend ? Colors.mainAccent : Colors.inactive,
        }}
        className="mb-8 mt-4 h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
        {loading ? (
          <Spinner />
        ) : (
          <Text variant={TextVariantTypes.WHITE_17}>{t('Settings.ContactUs.send')}</Text>
        )}
      </Pressable>
      <View className="h-10" />
    </View>
    </View>
  )
}

export default ContactCompanySubscription
