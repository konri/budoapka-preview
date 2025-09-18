import React from 'react'
import { View } from 'react-native'
import RadioSelected from '@assets/icons/radioSelected.svg'
import RadioNotSelected from '@assets/icons/radioNotSelected.svg'

interface CheckboxProps {
  isSelected: boolean
}

const Checkbox = ({ isSelected }: CheckboxProps) => {
  return isSelected ? (
    <View className="border rounded-[8px] border-lightNeutral">
      <RadioSelected />
    </View>
  ) : (
    <View className="border rounded-[8px] border-lightNeutral">
      <RadioNotSelected />
    </View>
  )
}

export default Checkbox
