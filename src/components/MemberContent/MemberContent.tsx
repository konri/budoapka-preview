import { useMutation, useQuery } from '@apollo/client'
import MembersProgressBar from '@components/Members/MembersProgressBar'
import UpgradePlan from '@components/Members/UpgradePlan'
import YourTeam from '@components/Members/YourTeam'
import SubscriptionExpired from '@components/SubscriptionExpired/SubscriptionExpired'
import AddMember from '@components/shared/AddMember'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect } from 'react'
import { View } from 'react-native'

import {
  ADD_COOPERATOR_TO_COMPANY,
  MY_COOPERATORS,
  MyCooperatorsQueryResponse,
} from '@/apollo/queries/members.schema'

import { useSubscriptionCompanyStore } from '@store/subscription'

interface MemberContentProps {
  setIsMainModalOpen?: (isOpen: boolean) => void
  addedSuccessful?: () => void
}

const MemberContent = ({ setIsMainModalOpen, addedSuccessful }: MemberContentProps) => {
  const { plan, endDate } = useSubscriptionCompanyStore((state) => state)

  const {
    data: cooperatorsData,
    loading: cooperatorsLoading,
    refetch,
  } = useQuery<MyCooperatorsQueryResponse>(MY_COOPERATORS)
  const isExpired = new Date(endDate) < new Date()
  const [addCooperatorToCompany, { loading: addCooperatorToCompanyLoading }] =
    useMutation(ADD_COOPERATOR_TO_COMPANY)

  const cooperators = cooperatorsData?.myCooperators || []
  const cooperatorIds = cooperators.map((cooperator) => cooperator.cooperator.id)

  const availableMembers = plan?.amountMembers || 1

  const handleAddButton = useCallback(
    (id: string, name: string) => {
      addCooperatorToCompany({
        variables: {
          name,
          cooperatorId: id,
        },
      })
        .then(() => {
          addedSuccessful?.()
        })
        .finally(() => {
          refetch()
        })
    },
    [refetch]
  )

  return (
    <View>
      <View>
        {cooperatorsLoading ? (
          <Spinner status="warning" />
        ) : (
          <YourTeam
            members={cooperators}
            membersLimit={availableMembers}
            refetchCooperators={refetch}
          />
        )}
      </View>

      {isExpired ? (
        <SubscriptionExpired isCompanyExpired />
      ) : cooperators.length === availableMembers ? (
        <UpgradePlan />
      ) : (
        <AddMember
          role={UserRole.COOPERATOR}
          addMember={handleAddButton}
          addedMembers={cooperatorIds}
          setIsModalOpen={setIsMainModalOpen}
          closeMainModal={false}
          isAddButtonLoading={addCooperatorToCompanyLoading}
        />
      )}

      <View className="h-20" />
    </View>
  )
}

export default MemberContent
