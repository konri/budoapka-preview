import React from 'react'
import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Divider from '@components/shared/Divider'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'expo-router'

const UpgradePlan = () => {
  const { t } = useTranslation()
  const router = useRouter()

  const handleUpgrade = () => {
    router.navigate({
      pathname: '/(withoutDrawer)/subscription',
      params: { canGoBack: true },
    })
  }

  return (
    <View className="bg-white border border-lightNeutral rounded-24px px-10 py-6 mx-7 shadow-xl items-center justify-center">
      <Text variant={TextVariantTypes.DEFAULT_16}>{t('Members.noSlots')}</Text>

      <Divider className="my-5" />

      <View className="flex-row">
        <Pressable onPress={handleUpgrade}>
          <Text
            className="text-mainAccent"
            variant={TextVariantTypes.DEFAULT_16}
          >
            {t('Members.upgrade')}
          </Text>
        </Pressable>
        <Text variant={TextVariantTypes.DEFAULT_16}>{t('Members.toPlan')}</Text>
      </View>

      <Text className="my-5" variant={TextVariantTypes.DEFAULT_16}>
        {t('Overview.or')}
      </Text>

      <Text className="text-center" variant={TextVariantTypes.DEFAULT_16}>
        {t('Members.deleteMembers')}
      </Text>
    </View>
  )
}

export default UpgradePlan
