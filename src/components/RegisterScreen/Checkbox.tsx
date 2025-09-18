import React from 'react'
import { View } from 'react-native'
import Icon from 'react-native-vector-icons/MaterialIcons'
import Colors from '@constants/colors'

export type CheckBoxProps = {
  checked: boolean
}

export function CheckBox({ checked }: CheckBoxProps) {
  const backgroundColor = checked ? Colors.mainAccent : Colors.mainBg
  const borderColor = checked ? Colors.mainAccent : Colors.inactive

  return (
    <View
      className="w-6 h-6 rounded-[8px] justify-center items-center"
      style={{
        backgroundColor,
        borderColor,
        borderWidth: 1,
        borderRadius: 5,
      }}
    >
      <Icon name="check" style={{ color: Colors.mainBg, fontSize: 17 }} />
    </View>
  )
}
