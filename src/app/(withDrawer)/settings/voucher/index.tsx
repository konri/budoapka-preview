import { SafeAreaView, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import React from 'react'
import HeaderNav from '@components/shared/HeaderNav'
import Animated, { LinearTransition } from 'react-native-reanimated'
import Text from '@components/shared/Text'
import { ActiveCode } from '@app/(withoutDrawer)/subscription/confirmation/ActiveCode'
import { TextVariantTypes } from '@constants/textVariants'

const Voucher = () => {
  const router = useRouter()
  const { t } = useTranslation()


  return (
    <SafeAreaView className="px-2 flex-1">
        <HeaderNav label={t('Settings.voucher')} />

      <View
        className="mx-2 px-2 rounded-20px border-0.5 border-neutral bg-white min-h-40px items-center py-2 px-5 mt-2 mb-3"
      >
        <ActiveCode voucher />
      </View>
      <Text
        variant={TextVariantTypes.DEFAULT_14}
        className="px-2"
        style={{ textAlign: 'center' }}
      >
        {t('Settings.voucherDesc')}
      </Text>
    </SafeAreaView>
  )
}

export default Voucher
