import React, { useCallback, useEffect, useState } from 'react'
import { Modal, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import HeaderNav from '@components/shared/HeaderNav'
import { useTranslation } from 'react-i18next'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Divider from '@components/shared/Divider'
import { useQuery } from '@apollo/client'
import {
  MY_COOPERATORS,
  MyCooperatorsQueryResponse,
} from '@/apollo/queries/members.schema'
import { Spinner } from '@ui-kitten/components'
import CooperatorItem from '@components/CreateProject/CooperatorItem'
import { ColabUserDTO } from '@/apollo/queries/projects.schema'
import AddMembersModal from '@components/CreateProject/AddMembersModal'

interface AddCooperatorsModalProps {
  isModalOpen: boolean
  setIsModalOpen: (isOpen: boolean) => void
  currentCooperators: string[]
  setCooperators?: (ids: string[]) => void
  setCooperatorsWithDetails?: (cooperators: ColabUserDTO[]) => void
}

const AddCooperatorsModal = ({
  isModalOpen,
  setIsModalOpen,
  currentCooperators,
  setCooperators,
  setCooperatorsWithDetails,
}: AddCooperatorsModalProps) => {
  const { t } = useTranslation()

  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false)
  const [selectedCooperators, setSelectedCooperators] =
    useState(currentCooperators)

  const {
    data: cooperatorsData,
    loading: cooperatorsLoading,
    refetch,
  } = useQuery<MyCooperatorsQueryResponse>(MY_COOPERATORS, {
    fetchPolicy: 'no-cache',
  })

  const cooperators = cooperatorsData?.myCooperators || []
  // const cooperators: any[] = []

  useEffect(() => {
    refetch()
    if (isModalOpen) {
      setSelectedCooperators(currentCooperators)
    }
  }, [isModalOpen, isMemberModalOpen])

  const toggleSelectCooperator = useCallback(
    (id: string) => {
      if (selectedCooperators.includes(id)) {
        setSelectedCooperators(
          selectedCooperators.filter((currentId) => currentId !== id),
        )
      } else {
        setSelectedCooperators([...selectedCooperators, id])
      }
    },
    [selectedCooperators],
  )

  const handleConfirm = useCallback(() => {
    setCooperators?.(selectedCooperators)
    if (setCooperatorsWithDetails) {
      const cooperatorsWithDetails = selectedCooperators
        .map((cooperatorId) => {
          const cooperatorItem = cooperatorsData?.myCooperators.find(
            (item) => item.cooperator.id === cooperatorId,
          )
          return cooperatorItem ? cooperatorItem.cooperator : null
        })
        .filter((item): item is ColabUserDTO => item !== null)
      setCooperatorsWithDetails(cooperatorsWithDetails)
    }

    setIsModalOpen(false)
  }, [selectedCooperators])

  const handleManageMembersButton = useCallback(() => {
    setIsMemberModalOpen(true)
  }, [setIsMemberModalOpen])

  const getManageMembersButton = useCallback(
    () => (
      <Pressable
        onPress={handleManageMembersButton}
        className="h-40px w-full rounded-[8px] bg-mainAccent justify-center items-center mb-5"
      >
        <Text variant={TextVariantTypes.WHITE_17}>
          {t('Members.manageMembers')}
        </Text>
      </Pressable>
    ),
    [t, handleManageMembersButton],
  )

  return (
    <Modal animationType={'slide'} transparent visible={isModalOpen}>
      {!isMemberModalOpen && (
        <SafeAreaView className="flex-1 bg-mainBg">
          <View className="justify-between flex-1">
            <View className="px-7">
              <HeaderNav
                label={t('CreateProject.yourTeam')}
                goBackCallback={() => setIsModalOpen(false)}
              />
            </View>

            {cooperators.length > 0 && (
              <View className="px-7">
                {getManageMembersButton()}
                <Divider />
              </View>
            )}
            {cooperators.length === 0 && (
              <View className="h-full justify-center items-center px-7">
                <Text variant={TextVariantTypes.DEFAULT_16} className="mb-4">
                  {t('Members.addMemberEmpty')}
                </Text>
                {getManageMembersButton()}
              </View>
            )}

            {cooperators.length > 0 && (
              <ScrollView showsVerticalScrollIndicator={false} className="px-7">
                {cooperators.map((cooperatorItem) => (
                  <Pressable
                    key={cooperatorItem.cooperator.id}
                    onPress={() =>
                      toggleSelectCooperator(cooperatorItem.cooperator.id)
                    }
                  >
                    <CooperatorItem
                      cooperator={cooperatorItem}
                      isSelected={selectedCooperators.includes(
                        cooperatorItem.cooperator.id,
                      )}
                    />
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {cooperatorsLoading && <Spinner status={'warning'} />}
          </View>
          <View className="px-7">
            <Divider />

            <Pressable
              onPress={handleConfirm}
              className="w-full rounded-[8px] bg-mainAccent h-40px justify-center items-center mt-5"
            >
              <Text variant={TextVariantTypes.WHITE_17}>
                {t('Members.confirm')}
              </Text>
            </Pressable>
          </View>
        </SafeAreaView>
      )}
      {isMemberModalOpen && (
        <AddMembersModal
          setIsModalOpen={setIsMemberModalOpen}
          setIsMainModalOpen={setIsModalOpen}
          addedSuccessful={() => setIsMemberModalOpen(false)}
        />
      )}
    </Modal>
  )
}

export default AddCooperatorsModal
