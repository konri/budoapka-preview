import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useCallback } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Dimensions, Image, Pressable, ScrollView, View } from 'react-native'

const { width } = Dimensions.get('window')

const InvitationNoAccess = () => {
  const { t } = useTranslation()
  return (
    <View className="scrollbar-hide flex w-full items-center justify-center">
      <Image
        source={require('@assets/img/invitationWrong.webp')}
        style={{
          resizeMode: 'contain',
          width,
          maxWidth: 600,
          maxHeight: 350,
        }}
      />
      <Text className="p-7 text-center" variant={TextVariantTypes.DEFAULT_16}>
        {t('Invitation.noAccessMessage')}
      </Text>
    </View>
  )
}

export default InvitationNoAccess
