import { ColabUserDTO } from '@/apollo/queries/projects.schema'
import { Modal, Pressable, SafeAreaView, View } from 'react-native'
import BackArrow from '@assets/icons/backArrow.svg'
import React from 'react'
import MemberDescription from '@components/CreateProject/MemberDescription'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import CloseIcon from '@assets/icons/closeIcon.svg'
import { useTranslation } from 'react-i18next'

interface MemberDetailsModalProps {
  open: boolean
  isEditable: boolean
  close: () => void
  member: ColabUserDTO
  handleRemoveMember: () => void
}

const MemberDetailsModal: React.FC<MemberDetailsModalProps> = ({
  member,
  open,
  close,
                                                                 isEditable,
  handleRemoveMember,
}) => {
  const { t } = useTranslation()
  const {
    user: { picture, name, email },
  } = member
  return (
    <Modal animationType={'slide'} transparent visible={open}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <View className="w-80% p-4 bg-white rounded-[8px] justify-between m-4">
          <View className="flex-row justify-between items-center">
            <Text variant={TextVariantTypes.DEFAULT_17}>
              {t('Projects.memberDetails')}
            </Text>
            <Pressable onPress={close}>
              <CloseIcon />
            </Pressable>
          </View>
          <View className="my-2 w-full border-0.5 border-inactive" />
          <MemberDescription
            picture={picture}
            email={email}
            name={name}
            handleRemoveMember={
              isEditable ? () => handleRemoveMember() : undefined
            }
          />
        </View>
              </SafeAreaView>
      </View>
    </Modal>
  )
}

export default MemberDetailsModal
