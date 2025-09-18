import React, { useCallback } from 'react'
import { router } from 'expo-router'
import { Pressable } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'

const EmailRegisterButton = () => {
  const { t } = useTranslation()

  const handleRegisterPress = useCallback(() => {
    router.push('/register/')
  }, [])

  return (
    <Pressable
      className="flex-row h-[40px] bg-mainAccent w-full rounded-[8px] items-center"
      onPress={handleRegisterPress}
    >
      <Text
        variant={TextVariantTypes.WHITE_17}
        className="text-center w-full"
        numberOfLines={1}
      >
        {t('Hello.register')}
      </Text>
    </Pressable>
  )
}

export default EmailRegisterButton
