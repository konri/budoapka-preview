import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import HeaderNav from '@components/shared/HeaderNav'
import React, { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocalSearchParams, useRouter } from 'expo-router'
import SuccessAddIcon from '@assets/icons/success_add.svg'
import SuccessSentIcon from '@assets/icons/success_sent.svg'
import PrimaryButton from '@components/Button/Button'
import Title from '@components/shared/Title'
import { TextVariantTypes } from '@constants/textVariants'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'

export enum SuccessModalType {
  freeTrial = 'freeTrial',
  enterpriseForm = 'enterpriseForm',
  subscriptionPlan = 'subscriptionPlan',
  voucher = 'voucherPlan',
}
const SuccessModal = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  const { canGoBack, type } = useLocalSearchParams<{
    canGoBack?: boolean
    type: SuccessModalType
  }>()

  const Icon = useMemo(() => {
    switch (type) {
      case SuccessModalType.enterpriseForm:
        return SuccessSentIcon
      case SuccessModalType.freeTrial:
      case SuccessModalType.subscriptionPlan:
      case SuccessModalType.voucher:
      default:
        return SuccessAddIcon
    }
  }, [type])

  const onAction = useCallback(() => {
    switch (type) {
      case SuccessModalType.freeTrial:
      case SuccessModalType.enterpriseForm:
      case SuccessModalType.subscriptionPlan:
      case SuccessModalType.voucher:
        router.replace('/overview')
        break
    }
  }, [type])
  return (
    <SafeAreaView
      className="flex-1 bg-mainAccent"
      edges={['right', 'top', 'left']}
    >
      <View className="flex flex-1 pb-6 justify-between">
        <View className="flex flex-col items-center justify-center px-4">
          <View className="w-[200px] h-[200px] bg-white rounded-full flex items-center justify-center">
            <Icon width={100} height={100} />
          </View>
          <View className={'py-4'}>
            <Title style={{ color: Colors.white }}>
              {t(`SuccessModal.${type}.title`)}
            </Title>
          </View>
          <Text
            variant={TextVariantTypes.WHITE_17}
            style={{ color: Colors.white, textAlign: 'center' }}
          >
            {t(`SuccessModal.${type}.description`)}
          </Text>
        </View>

        <View className="py-4 px-4">
          <PrimaryButton
            text={t(`SuccessModal.${type}.button`)}
            textVariant={TextVariantTypes.DEFAULT_16}
            bgColor="bg-white"
            onPress={onAction}
          />
        </View>
      </View>
    </SafeAreaView>
  )
}

export default SuccessModal
