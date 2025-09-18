import React, { useState } from 'react'
import { Image, Pressable, View } from 'react-native'
import { Spinner } from '@ui-kitten/components'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import TrashIcon from '@assets/icons/redTrashIcon.svg'
import DeleteCooperatorFromCompanyModal from '@components/Members/DeleteCooperatorFromCompanyModal'
import { ApolloQueryResult } from '@apollo/client'
import { MyCooperatorsQueryResponse } from '@/apollo/queries/members.schema'
import MemberAvatar from '@components/CreateProject/MemberAvatar'

interface MemberItemProps {
  displayName: string
  name: string
  picture: string
  id: string
  refetchCooperators: () => Promise<
    ApolloQueryResult<MyCooperatorsQueryResponse>
  >
}

const MemberItem = ({
  displayName,
  name,
  picture,
  id,
  refetchCooperators,
}: MemberItemProps) => {
  const [isDeleteMemberModalOpen, setIsDeleteMemberModalOpen] = useState(false)

  return (
    <View className="flex-row justify-between items-center py-6">
      <View className="w-50px h-50px">
        {picture && <MemberAvatar picture={picture} />}
      </View>

      <View className="flex-row justify-between flex-1 items-center">
        <View className="ml-4">
          <Text variant={TextVariantTypes.DEFAULT_18}>{displayName}</Text>
          <Text variant={TextVariantTypes.NEUTRAL_14}>{name}</Text>
        </View>

        <Pressable onPress={() => setIsDeleteMemberModalOpen(true)}>
          <TrashIcon />
        </Pressable>
      </View>

      <DeleteCooperatorFromCompanyModal
        isModalOpen={isDeleteMemberModalOpen}
        setIsModalOpen={setIsDeleteMemberModalOpen}
        memberId={id}
        refetchCooperators={refetchCooperators}
      />
    </View>
  )
}

export default MemberItem
