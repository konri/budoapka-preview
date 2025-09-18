import { useMutation } from '@apollo/client'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { CREATE_FEEDBACK } from '@/apollo/queries/settings.schema'
import { isEmailValid } from '@/services/user/validators'

interface ContactUsContentProps {
  done?: () => void
}
const ContactUsContent = ({done}: ContactUsContentProps) => {
  const { t } = useTranslation()

  const [createFeedback, { loading }] = useMutation(CREATE_FEEDBACK)

  const [title, setTitle] = useState('')
  const [email, setEmail] = useState('')
  const [description, setDescription] = useState('')

  const canSend = title && email && isEmailValid(email) && description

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
        done?.()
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
    <View>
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
        className="mt-4 h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
        {loading ? (
          <Spinner />
        ) : (
          <Text variant={TextVariantTypes.WHITE_17}>{t('Settings.ContactUs.send')}</Text>
        )}
      </Pressable>
    </View>
  )
}

export default ContactUsContent
