import React from 'react'
import { View } from 'react-native'
import Animated, {
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'
import { accountTypeIds } from '@constants/accountType'
import Colors from '@constants/colors'

interface AccountTypePaginationIndicatorProps {
  progress: SharedValue<number>
}

const AccountTypePaginationIndicator = ({
  progress,
}: AccountTypePaginationIndicatorProps) => {
  return (
    <View className="flex-row gap-20px items-center h-[50px]">
      {accountTypeIds.map((item, idx) => {
        const inputRange = [
          (idx - 2) * 50,
          (idx - 1) * 50,
          idx * 50,
          (idx + 1) * 50,
          (idx + 2) * 50,
        ]

        const dotFill = idx === 1 ? Colors.mainAccent : Colors.mainFont

        const dotAnimatedStyle = useAnimatedStyle(() => ({
          backgroundColor: interpolateColor(progress.value, inputRange, [
            'transparent',
            'transparent',
            dotFill,
            'transparent',
            'transparent',
          ]),
          borderColor: interpolateColor(
            progress.value,
            [0, 50, 100],
            [Colors.mainFont, Colors.mainAccent, Colors.mainFont],
          ),
          width: interpolate(progress.value, inputRange, [10, 10, 13, 10, 10]),
          height: interpolate(progress.value, inputRange, [10, 10, 13, 10, 10]),
        }))

        return (
          <Animated.View
            key={item}
            className="w-10px h-10px border rounded-[8px]"
            style={dotAnimatedStyle}
          />
        )
      })}
    </View>
  )
}

export default AccountTypePaginationIndicator
