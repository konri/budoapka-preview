import React from 'react'
import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'

interface PrimaryButtonProps {
  text: string
  bgColor?: string
  disabledColor?: string
  textVariant?: TextVariantTypes
  onPress: () => void
  disabled?: boolean
}

const PrimaryButton = ({
  text,
  bgColor = 'bg-mainAccent',
  disabledColor = 'bg-inactive',
  textVariant = TextVariantTypes.WHITE_17,
  onPress,
  disabled = false,
}: PrimaryButtonProps) => {
  const backgroundColor = disabled ? disabledColor : bgColor

  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <View
        className={`w-full h-[30px] ${backgroundColor} rounded-[8px] justify-center items-center px-2`}
      >
        <Text variant={textVariant} className="text-center">{text}</Text>
      </View>
    </Pressable>
  )
}

export default PrimaryButton
