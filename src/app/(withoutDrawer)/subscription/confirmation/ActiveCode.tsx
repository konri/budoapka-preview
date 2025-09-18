import { ActivityIndicator, Pressable, View } from 'react-native'
import InputWithLabel from '@components/shared/InputWithLabel'
import SmallCheckIcon from '@assets/icons/smallCheckIcon.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useState } from 'react'
import { useApolloClient } from '@apollo/client'
import { useTranslation } from 'react-i18next'
import {
  GET_PLAN_BY_PROMO_CODE,
  GetPlanByPromoCode,
} from '@/apollo/queries/subscription.schema'
import { SuccessModalType } from '@app/(withoutDrawer)/successModal'
import Toast from 'react-native-toast-message'
import { useRouter } from 'expo-router'
import { Spinner } from '@ui-kitten/components'
interface ActiveCodeProps {
  onCodeSuccess?: (code: string) => void
  voucher?: boolean
}
export const ActiveCode = ({ onCodeSuccess, voucher }: ActiveCodeProps) => {
  const client = useApolloClient()
  const router = useRouter()

  const { t } = useTranslation()
  const [code, setCode] = useState('')
  const [discountError, setDiscountError] = useState(false)
  const [discountLoading, setDiscountLoading] = useState(false)

  const onDiscountAction = async () => {
    setDiscountLoading(true)
    try {
      const { data } = await client.query<GetPlanByPromoCode>({
        query: GET_PLAN_BY_PROMO_CODE,
        variables: { code },
        fetchPolicy: 'no-cache',
      })
      if (data.useCode.isVoucher) {
        router.push({
          pathname: '/successModal',
          params: { canGoBack: false, type: SuccessModalType.voucher },
        })
      } else {
        if (voucher) {
          setDiscountError(true)
          return
        }
        onCodeSuccess?.(data.useCode.paymentCode)
        Toast.show({
          type: 'success',
          text1: t('SubscriptionCheckout.discountActivated'),
          position: 'bottom',
        })
      }
    } catch (e) {
      console.error('Error on discount action', JSON.stringify(e))
      setDiscountError(true)
      setDiscountLoading(false)
    }
  }
  return (
    <View className="flex flex-col items-center justify-between py-4">
      <View className="flex flex-row">
        <View className="w-80%">
          <InputWithLabel
            placeholder={t('SubscriptionCheckout.discountLabel')}
            value={code}
            handleValueChange={setCode}
          />
        </View>
        <Pressable
          className="rounded-[8px] bg-mainAccent flex justify-center items-center w-[48px] h-[48px] ml-3"
          onPress={onDiscountAction}
        >
          {discountLoading ? (
            <Spinner status={'warning'} />
          ) : (
            <SmallCheckIcon />
          )}
        </Pressable>
      </View>
      {discountError && (
        <Text variant={TextVariantTypes.ERROR_14}>
          {t(
            voucher
              ? 'SubscriptionCheckout.discountError'
              : 'SubscriptionCheckout.voucherError',
          )}
        </Text>
      )}
    </View>
  )
}
