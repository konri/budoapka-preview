import { Pressable, SafeAreaView, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import React, { useCallback, useState } from 'react'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import { isEmailValid } from '@/services/user/validators'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Colors from '@constants/colors'
import { useMutation } from '@apollo/client'
import { CREATE_FEEDBACK } from '@/apollo/queries/settings.schema'
import { Spinner } from '@ui-kitten/components'
import Toast from 'react-native-toast-message'

const ContactUs = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const [createFeedback, { loading }] = useMutation(CREATE_FEEDBACK)

  const [title, setTitle] = useState('')
  const [email, setEmail] = useState('')
  const [description, setDescription] = useState('')

  const canSend = title && email && isEmailValid(email) && description

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const handleSend = useCallback(() => {
    createFeedback({
      variables: {
        comment: description,
        topic: title,
        email,
      },
    })
      .then(() => {
        setTitle('')
        setEmail('')
        setDescription('')

        Toast.show({
          type: 'success',
          text1: t('Settings.ContactUs.success'),
          position: 'bottom',
        })
      })
      .catch(() => {
        Toast.show({
          type: 'error',
          text1: t('Settings.ContactUs.error'),
          position: 'bottom',
        })
      })
  }, [title, email, description])

  return (
    <SafeAreaView>
      <View className="px-7">
        <HeaderNav label={t('Settings.contactUs')} goBackCallback={goBack} />
        <InputWithLabel
          inputLabel={t('Settings.ContactUs.title')}
          value={title}
          handleValueChange={setTitle}
        />
        <InputWithLabel
          inputLabel={t('Settings.ContactUs.email')}
          value={email}
          handleValueChange={setEmail}
          showErrorMessage={!!email && !isEmailValid(email)}
          errorMessage={t('Register.errors.emailWrongFormat')}
        />
        <InputWithLabel
          inputLabel={t('Settings.ContactUs.description')}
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
          className="h-40px w-full justify-center items-center bg-mainAccent rounded-32px mt-4"
        >
          {loading ? (
            <Spinner />
          ) : (
            <Text variant={TextVariantTypes.WHITE_17}>
              {t('Settings.ContactUs.send')}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

export default ContactUs
