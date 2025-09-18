import React from 'react'
import { Modal, SafeAreaView, ScrollView, View } from 'react-native'
import HeaderNav from '@components/shared/HeaderNav'
import { useTranslation } from 'react-i18next'

import MemberContent from '@components/MemberContent/MemberContent'
import Toast, { BaseToast } from 'react-native-toast-message'
import Colors from '@constants/colors'

interface AddMembersModalProps {
  setIsModalOpen: (isOpen: boolean) => void
  setIsMainModalOpen: (isOpen: boolean) => void
  addedSuccessful: () => void
}

const AddMembersModal = ({
  setIsModalOpen,
  setIsMainModalOpen,
  addedSuccessful,
}: AddMembersModalProps) => {
  const { t } = useTranslation()
  return (
    <SafeAreaView className="flex-1 bg-mainBg">
      <ScrollView>
        <View className="justify-between flex-1">
          <View className="px-7">
            <HeaderNav
              label={t('Members.members')}
              goBackCallback={() => setIsModalOpen(false)}
            />
          </View>

          <MemberContent
            setIsMainModalOpen={setIsMainModalOpen}
            addedSuccessful={addedSuccessful}
          />
          <Toast
            config={{
              notification: (props) => (
                <BaseToast
                  {...props}
                  style={{
                    borderLeftColor: Colors.mainAccent,
                    borderLeftWidth: 5,
                  }}
                  contentContainerStyle={{ paddingHorizontal: 15 }}
                  text1Style={{
                    fontSize: 15,
                    fontWeight: '400',
                  }}
                  text2NumberOfLines={3}
                />
              ),
            }}
            topOffset={70}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export default AddMembersModal
