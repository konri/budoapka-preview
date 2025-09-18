import React, { useCallback } from 'react'
import { Modal, Pressable, SafeAreaView, View } from 'react-native'
import Text from '@components/shared/Text'
import BackArrow from '@assets/icons/backArrow.svg'
import EmergencyIcon from '@assets/icons/emergencyIcon.svg'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import Divider from '@components/shared/Divider'
import { ApolloQueryResult, useMutation } from '@apollo/client'
import {
  DELETE_COOPERATOR_FROM_COMPANY,
  MyCooperatorsQueryResponse,
} from '@/apollo/queries/members.schema'
import { Spinner } from '@ui-kitten/components'
import { useMembersStore } from '@store/members'

interface DeleteMemberModalProps {
  isModalOpen: boolean
  setIsModalOpen: (isOpen: boolean) => void
  memberId: string
  refetchCooperators: () => Promise<
    ApolloQueryResult<MyCooperatorsQueryResponse>
  >
}

const DeleteCooperatorFromCompanyModal = ({
  isModalOpen,
  setIsModalOpen,
  memberId,
  refetchCooperators,
}: DeleteMemberModalProps) => {
  const { t } = useTranslation()

  const setCooperatorIds = useMembersStore((state) => state.setCooperatorIds)

  const [deleteCooperator, { loading }] = useMutation(
    DELETE_COOPERATOR_FROM_COMPANY,
  )

  const handleDeleteCooperator = useCallback(() => {
    deleteCooperator({ variables: { cooperatorId: memberId } }).then(() => {
      refetchCooperators().then((res) =>
        setCooperatorIds(
          res.data.myCooperators.map((cooperator) => cooperator.cooperator.id),
        ),
      )
      setIsModalOpen(false)
    })
  }, [memberId, deleteCooperator, refetchCooperators])

  return (
    <Modal animationType={'slide'} transparent visible={isModalOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <View className="justify-center gap-10 flex-1 p-7">
          <Pressable onPress={() => setIsModalOpen(false)}>
            <BackArrow />
          </Pressable>
          <View className="p-7 bg-white shadow-xl border-0.5 border-neutral rounded-24px justify-around items-center">
            <EmergencyIcon />
            <Text className="text-center p-4 text-small36">
              {t('Members.deleteMember')}
            </Text>

            <Divider />

            <Text
              className="p-4 text-center"
              variant={TextVariantTypes.DEFAULT_16}
            >
              {t('Members.deleteMemberDescription')}
            </Text>
            <Text variant={TextVariantTypes.DEFAULT_16}>
              {t('Members.deleteMemberDescriptionSure')}
            </Text>
          </View>

          <Pressable
            onPress={handleDeleteCooperator}
            className="bg-red h-40px rounded-[8px] justify-center items-center"
          >
            {loading ? (
              <Spinner status="basic" />
            ) : (
              <Text variant={TextVariantTypes.WHITE_17}>
                {t('Members.delete')}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => setIsModalOpen(false)}
            className="bg-white border-0.5 border-neutral h-40px rounded-[8px] justify-center items-center"
          >
            <Text variant={TextVariantTypes.DEFAULT_17}>
              {t('Members.cancel')}
            </Text>
          </Pressable>
        </View>
              </SafeAreaView>
      </View>
    </Modal>
  )
}

export default DeleteCooperatorFromCompanyModal
