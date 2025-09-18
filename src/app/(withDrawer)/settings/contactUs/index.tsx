import ContactUsContent from '@components/ContactUs/ContactUsContent'
import { useTranslation } from 'react-i18next'
import { ScrollView, View } from 'react-native'

import HeaderNav from '../../../../components/shared/HeaderNav'

const ContactUs = () => {
  const { t } = useTranslation()

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        width: '100%',
        alignItems: 'center',
      }}>
      <View className=" w-full flex-1 rounded-[8px] px-2 py-3 lg:w-[800px] lg:px-0">
        <HeaderNav label={t('Settings.contactUs')} />
        <ContactUsContent />
      </View>
    </ScrollView>
  )
}

export default ContactUs
