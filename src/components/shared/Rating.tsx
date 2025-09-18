import React from 'react'
import { View, Pressable, StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'

interface RatingProps {
  selected: number // Number of selected stars
  onSelect?: (rating: number) => void // Callback when a star is selected
}

const Rating = ({ selected, onSelect }: RatingProps) => {
  const stars = Array.from({ length: 5 }, (_, index) => index + 1)

  return (
    <View className="ml-2 -mt-4 mb-4">
      <View style={styles.container}>
        {stars.map((star) => (
          <Pressable key={star} onPress={() => onSelect?.(star)}>
            <Svg
              width="64"
              height="64"
              viewBox="0 0 20 20"
              fill={star <= selected ? '#FFD700' : '#A0A0A0'}
              xmlns="http://www.w3.org/2000/svg"
            >
              <Path d="M5.5 10L6.67 13.17L10 13.5L7.5 15.83L8.33 19L5.5 17.17L2.67 19L3.5 15.83L1 13.5L4.33 13.17L5.5 10Z" />
            </Svg>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
})

export default Rating
