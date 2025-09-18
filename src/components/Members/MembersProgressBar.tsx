import React from 'react'
import { View, ViewProps } from 'react-native'

interface MembersProgressProps extends ViewProps {
  progress: number
}

const MembersProgressBar = ({ progress, style }: MembersProgressProps) => {
  return (
    <View style={style}>
      <View className="h-[10px] border border-neutral rounded-[5px] p-[1px]">
        <View
          className="h-[6px] rounded-[3px] bg-mainAccent"
          style={{ width: `${progress}%` }}
        />
      </View>
    </View>
  )
}

export default MembersProgressBar
