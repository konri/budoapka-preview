import React, { useEffect } from 'react'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { Dimensions } from 'react-native'

interface SlideInAnimationViewProps {
  children: React.ReactNode
  isContentLoaded: boolean
}

const { width } = Dimensions.get('window')

const SlideInAnimationView = ({
  children,
  isContentLoaded,
}: SlideInAnimationViewProps) => {
  const contentViewOffset = useSharedValue(width)

  const contentViewSlideIn = useAnimatedStyle(() => ({
    left: contentViewOffset.value,
  }))

  const bgViewSlideOut = useAnimatedStyle(() => ({
    left: contentViewOffset.value - width,
  }))

  useEffect(() => {
    if (isContentLoaded) {
      contentViewOffset.value = withDelay(
        500,
        withTiming(0, {
          duration: 500,
          easing: Easing.out(Easing.quad),
        }),
      )
    }
  }, [isContentLoaded])

  return (
    <>
      <Animated.View
        style={bgViewSlideOut}
        className="flex-1 absolute bg-mainAccent m-0"
      />
      <Animated.View
        className="flex-1 absolute bg-white m-0 lg:hidden"
        style={contentViewSlideIn}
      >
        {children}
      </Animated.View>
    </>
  )
}

export default SlideInAnimationView
