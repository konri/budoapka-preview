import React, { useEffect, useState } from 'react'
import { Dimensions, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated'
import * as SecureStore from 'expo-secure-store'
import { useAppStore } from '@store/app'
import { Config } from '@config/appConfig'
import Logo from '@assets/img/logo_white.svg'
import { SafeAreaView } from 'react-native-safe-area-context'

const { height } = Dimensions.get('window')

const AppTitleAnimation = () => {
  const textOffset = useSharedValue(height * 1.5)
  const [showLoginAnimation, setShowLoginAnimation] = useState(true)

  const setShouldShowLoginAnimation = useAppStore(
    (state) => state.setShouldShowLoginAnimation,
  )

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    top: textOffset.value,
  }))

  useEffect(() => {
    // animate
    textOffset.value = withTiming(height * 0.5 - 36, {
      duration: 1000,
      easing: Easing.out(Easing.quad),
    })
    setTimeout(() => {
      setShowLoginAnimation(false)
    }, 3000)

    // check token asynchronously
    const checkToken = async () => {
      const token = await SecureStore.getItemAsync(Config.TOKEN_KEY)
      if (token) {
        setShouldShowLoginAnimation(false)
      }
    }
    checkToken()
  }, [])

  if (!showLoginAnimation) {
    return null
  }

  return (
    <SafeAreaView
      className="absolute flex-1 w-full h-full bg-mainAccent z-50"
    >
      <Animated.View
        className="absolute w-full text-center"
        style={titleAnimatedStyle}
      >
        <Logo className="w-[300px]" width={300} height={160} />
      </Animated.View>
    </SafeAreaView>
  )
}

export default AppTitleAnimation
