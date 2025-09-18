import ContactUSBannerBg from '@/assets/img/contactUs.svg'
import { ContactUsModal } from '@components/ContactUs/ContactUsModal'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'

export const ContactUsBanner = () => {
  const { t } = useTranslation()
  const [showBanner, setShowBanner] = useState(false)
  return (
    <>
      <Pressable onPress={() => setShowBanner(true)} className="hidden lg:flex fixed z-50 bottom-4 -left-[32px]">
        <View className="relative flex h-[68px] w-[298px]">
          <Text variant={TextVariantTypes.DEFAULT_12} className="left-[104px] top-[34px]">
            {t('Settings.ContactUs.banner')}
          </Text>
          <ContactUSBannerBg />
        </View>
      </Pressable>
      <ContactUsModal isOpen={showBanner} setIsOpen={setShowBanner} />
    </>
  )
}
