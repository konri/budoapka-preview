import React, { useState, useEffect } from 'react'
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native'

interface DismissKeyboardViewProps {
  children: React.ReactNode
}

const DismissKeyboardView = ({
  children,
  ...props
}: DismissKeyboardViewProps) => {
  return (
    <View
      className="w-full flex-1 bg-mainBg justify-center items-center"
      {...props}
    >
      <View className="w-full flex-1">{children}</View>
    </View>
  )
}

export default DismissKeyboardView
