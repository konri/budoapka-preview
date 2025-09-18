import React from 'react'
import { Dimensions } from 'react-native'
import Animated from 'react-native-reanimated'

interface AccountTypeDescriptionProps {
  description: string
  textColor: {
    color: string
  }
}

const AccountTypeDescription = ({
  textColor,
  description,
}: AccountTypeDescriptionProps) => {
  const { width } = Dimensions.get('window')

  return (
    <Animated.Text
      className="max-w-600px text-center h-16"
      style={[{ width: width * 0.8 }, textColor]}
    >
      {description}
    </Animated.Text>
  )
}

export default AccountTypeDescription
