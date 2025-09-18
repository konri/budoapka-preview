import { ViewProps } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
interface CardProps extends ViewProps {
  fullHeight?: boolean
}

export const Card = ({ children, fullHeight = true }: CardProps) => {
  return (
    <Animated.View
      layout={LinearTransition}
      className={`rounded-[8px] bg-white border-0.5 border-neutral overflow-hidden ${fullHeight ? 'h-full' : 'h-auto'} p-4`}
    >
      {children}
    </Animated.View>
  )
}
