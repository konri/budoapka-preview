import QRIcon from '@assets/icons/QRIcon.svg'
import PlusIcon from '@assets/icons/plusIcon.svg'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useAppStore } from '@store/app'
import { useUserStore } from '@store/user'
import { useRouter } from 'expo-router'
import React, { useCallback } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Dimensions, Image, Pressable, ScrollView, View } from 'react-native'

const { width } = Dimensions.get('window')

const SharedNoAccess = () => {
  const { t } = useTranslation()
  return (
    <ScrollView
      className="scrollbar-hide flex w-full"
      contentContainerStyle={{
        flexGrow: 1,
        width: '100%',
        alignItems: 'center',
      }}
    >
      <Image
        source={require('@assets/img/noContent.webp')}
        style={{
          resizeMode: 'contain',
          width,
          maxWidth: 600,
          maxHeight: 350,
        }}
      />
      <Text className="p-7 text-center" variant={TextVariantTypes.DEFAULT_16}>
        {t('Share.noAccessMessage')}
      </Text>
    </ScrollView>
  )
}

export default SharedNoAccess
