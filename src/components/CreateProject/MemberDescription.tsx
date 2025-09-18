import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import GrayTrashIcon from '@assets/icons/grayTrashIcon.svg'
import React from 'react'

interface MemberDescriptionProps {
  picture?: string
  name?: string
  email?: string
  handleRemoveMember?: () => void
}

const MemberDescription = ({
  picture,
  name,
  email,
  handleRemoveMember,
}: MemberDescriptionProps) => {
  return (
    <View className="flex-row justify-between items-center py-3">
      {picture && <MemberAvatar picture={picture} />}

      <View className="flex-row justify-between flex-1 items-center">
        <View className="ml-4">
          <Text variant={TextVariantTypes.DEFAULT_18}>{name}</Text>
          <Text variant={TextVariantTypes.NEUTRAL_14}>{email}</Text>
        </View>

        {handleRemoveMember && (
          <Pressable onPress={handleRemoveMember}>
            <GrayTrashIcon />
          </Pressable>
        )}
      </View>
    </View>
  )
}

export default MemberDescription
