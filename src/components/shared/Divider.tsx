import React from 'react'
import { View, ViewProps } from 'react-native'

const Divider = ({ style }: ViewProps) => {
  return <View style={style} className="w-full border-0.5 border-inactive" />
}

export default Divider
