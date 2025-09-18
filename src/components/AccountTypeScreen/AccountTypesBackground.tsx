import React from 'react'
import Animated, {
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated'
import Colors from '@constants/colors'
import { Dimensions } from 'react-native'

interface AccountTypesBackgroundProps {
  progress: SharedValue<number>
}

const AccountTypesBackground = ({ progress }: AccountTypesBackgroundProps) => {
  const { width, height } = Dimensions.get('window')

  const animatedBackground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 50, 100],
      [Colors.lightNeutral, Colors.mainFont, Colors.lightNeutral],
    ),
    width: interpolate(
      progress.value,
      [0, 50, 100],
      [width, width * 3, width * 1.5],
    ),
    height: interpolate(
      progress.value,
      [0, 50, 100],
      [height * 1.2, width * 1.2, height],
    ),
    transform: [
      {
        rotate: `-${interpolate(progress.value, [0, 50, 100], [0, 90, 180])}deg`,
      },
    ],
    top: interpolate(
      progress.value,
      [0, 50, 100],
      [height * 0.1, 0, -height * 0.2],
    ),
    left: interpolate(
      progress.value,
      [0, 50, 100],
      [width * 0.2, -width * 0.8, -width * 0.7],
    ),
    borderRadius: interpolate(progress.value, [0, 50, 100], [126, 80, 200]),
  }))

  return <Animated.View className="absolute" style={animatedBackground} />
}

export default AccountTypesBackground
