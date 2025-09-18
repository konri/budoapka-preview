import React, { useCallback } from 'react'
import { Image, Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Divider from '@components/shared/Divider'
import { useTranslation } from 'react-i18next'
import { useRouter } from 'expo-router'
import PrimaryButton from '@components/Button/Button'

interface SubscriptionExpiredProps {
  isCompanyExpired: boolean
  companyId?: string
  projectId?: string
  projectName?: string
  companyName?: string
  logoPath?: string
}
const SubscriptionExpired = ({
  isCompanyExpired,
  companyId,
  projectId,
  projectName,
  companyName,
  logoPath,
}: SubscriptionExpiredProps) => {
  const { t } = useTranslation()
  const router = useRouter()

  const onExpiredClick = useCallback(() => {
    if (isCompanyExpired) {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription',
        params: { canGoBack: true },
      })
    } else {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription/contactCompany',
        params: {
          companyId,
          projectId,
          companyName,
          logoPath,
        },
      })
    }
  }, [isCompanyExpired, companyId, projectId, companyName, logoPath])

  return (
    <View className="bg-white border border-lightNeutral rounded-24px px-10 py-6 mx-7 shadow-xl items-center justify-center">
      <Text variant={TextVariantTypes.DEFAULT_16}>
        {t('SubscriptionExpired.title')}
      </Text>
      <Divider className="my-5" />
      <View className="flex items-center w-full h-[200px]">
        <Image
          source={require('@assets/img/noContent.webp')}
          style={{
            resizeMode: 'contain',
            maxWidth: 200,
            maxHeight: 200,
          }}
        />
      </View>
      <Divider className="my-5" />
      <View className="w-full flex-col items-center">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t(
            isCompanyExpired
              ? 'SubscriptionExpired.description'
              : 'SubscriptionExpired.descriptionCompany',
            { companyName, projectName },
          )}
        </Text>
        <View className="w-full my-2">
          <PrimaryButton
            text={t(
              isCompanyExpired
                ? 'SubscriptionExpired.renew'
                : 'SubscriptionExpired.contactCompany',
            )}
            onPress={onExpiredClick}
          />
        </View>
      </View>
    </View>
  )
}

export default SubscriptionExpired
