import ContactUsContent from '@components/ContactUs/ContactUsContent'
import HeaderNav from '@components/shared/HeaderNav'
import { useTranslation } from 'react-i18next'
import { Modal, ScrollView, View } from 'react-native'

interface ContactUsModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
}

export const ContactUsModal = ({ isOpen, setIsOpen }: ContactUsModalProps) => {
  const { t } = useTranslation()
  return (
    <Modal animationType="slide" transparent visible={isOpen}>
      <ScrollView
        className="scrollbar-hide flex-1 backdrop-blur-sm"
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}>
        <View className="w-full flex-1 rounded-[8px] px-2 py-3 lg:m-7 lg:w-[600px] lg:px-0 lg:px-[24px]">
          <View className="h-auto rounded-[8px] border border-inactive bg-white px-4 py-4 lg:mx-7">
            <HeaderNav
              label={t('Settings.ContactUs.modalTitle')}
              closeCallback={() => setIsOpen(false)}
            />
            <ContactUsContent done={() => setIsOpen(false)} />
          </View>
        </View>
      </ScrollView>
    </Modal>
  )
}
