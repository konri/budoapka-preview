import React, { useState } from 'react'
import { Image, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import RadioSelectedIcon from '@assets/icons/radioSelected.svg'
import RadioNotSelectedIcon from '@assets/icons/radioNotSelected.svg'
import { CooperatorItem as CooperatorItemModel } from '@/apollo/queries/members.schema'
import MemberAvatar from '@components/CreateProject/MemberAvatar'

interface CooperatorItemProps {
  cooperator: CooperatorItemModel
  isSelected: boolean
}

const CooperatorItem = ({ cooperator, isSelected }: CooperatorItemProps) => {
  const {
    displayName,
    cooperator: {
      user: { picture, name },
    },
  } = cooperator

  return (
    <View className="flex-row justify-between items-center py-7 px-5 border border-lightNeutral rounded-24px my-3 bg-white shadow">
      <View className="w-40px h-40px">
        {picture && <MemberAvatar picture={picture} />}
      </View>

      <View className="flex-row justify-between flex-1 items-center">
        <View className="ml-4">
          <Text variant={TextVariantTypes.DEFAULT_18}>{displayName}</Text>
          <Text variant={TextVariantTypes.NEUTRAL_14}>{name}</Text>
        </View>

        {isSelected ? (
          <View className="shadow-md border rounded-[8px] border-lightNeutral">
            <RadioSelectedIcon />
          </View>
        ) : (
          <View className="shadow-md border rounded-[8px] border-lightNeutral">
            <RadioNotSelectedIcon />
          </View>
        )}
      </View>
    </View>
  )
}

export default CooperatorItem
