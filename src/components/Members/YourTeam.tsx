import { ApolloQueryResult } from '@apollo/client'
import MemberItem from '@components/Members/MemberItem'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Dimensions, View, Image } from 'react-native'

import Divider from '../shared/Divider'

import {
  CooperatorItem,
  MyCooperatorsQueryResponse,
} from '@/apollo/queries/members.schema'

interface YourTeamProps {
  members: CooperatorItem[]
  membersLimit: number
  refetchCooperators: () => Promise<
    ApolloQueryResult<MyCooperatorsQueryResponse>
  >
}
const { width } = Dimensions.get('window')

const YourTeam = ({
  members,
  membersLimit,
  refetchCooperators,
}: YourTeamProps) => {
  const { t } = useTranslation()

  return (
    <View className="mt-2 px-2 ">
      <View className="">
        <View className="mb-2 flex-row items-center justify-between">
          <Text variant={TextVariantTypes.DEFAULT_18}>
            {t('Members.yourTeam')}
          </Text>

          <View className="border-0.5 mx-6 w-full flex-1 border-neutral" />

          <Text variant={TextVariantTypes.DEFAULT_18}>
            {members.length}/{membersLimit}
          </Text>
        </View>
        {members.length === 0 && (
          <View className="flex flex-coljustify-center items-center">
            <Image
              source={require('@assets/img/noContent.webp')}
              style={{
                resizeMode: 'contain',
                width: width > 600 ? 400 : width,
                maxWidth: 600,
                height: 350,
              }}
            />
            <Text
              className="p-7 text-center"
              variant={TextVariantTypes.DEFAULT_16}
            >
              {t('Members.noMembers')}
            </Text>
          </View>
        )}
        {members.map((member, index) => (
          <View key={member.cooperator.id}>
            <MemberItem
              displayName={member.displayName}
              name={member.cooperator.user.name}
              picture={member.cooperator.user.picture}
              id={member.cooperator.id}
              refetchCooperators={refetchCooperators}
            />
            {index + 1 !== members.length && <Divider />}
          </View>
        ))}
      </View>
    </View>
  )
}

export default YourTeam
