import React from 'react'
import { accountTypeIds, accountTypeImages } from '@constants/accountType'
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated'
import {
  Dimensions,
  Image,
  ListRenderItemInfo,
  View,
  ViewToken,
} from 'react-native'

interface AccountTypeImagesSliderProps {
  progress: SharedValue<number>
  handleViewableItemsChanged: ({
    viewableItems,
  }: {
    viewableItems: ViewToken[]
  }) => void
  setIsImageLoaded: (isLoaded: boolean) => void
}

const AccountTypeImagesSlider = ({
  progress,
  handleViewableItemsChanged,
  setIsImageLoaded,
}: AccountTypeImagesSliderProps) => {
  const { width, height } = Dimensions.get('window')

  const renderItem = ({ item }: ListRenderItemInfo<string>) => {
    return (
      <View
        style={{
          width: width,
          justifyContent: 'center',
          alignItems: 'center',
          maxHeight: height * 0.6,
        }}
      >
        <Image
          source={accountTypeImages[item]}
          style={{
            resizeMode: 'contain',
            width: width,
            zIndex: 10,
          }}
          onLoad={() => setIsImageLoaded(true)}
        />
      </View>
    )
  }

  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      progress.value = interpolate(
        event.contentOffset.x,
        [0, width * 2],
        [0, 100],
      )
    },
  })

  return (
    <Animated.FlatList
      style={{ maxHeight: height * 0.5 }}
      data={accountTypeIds}
      renderItem={renderItem}
      horizontal
      pagingEnabled
      onScroll={handleScroll}
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
      onViewableItemsChanged={handleViewableItemsChanged}
    />
  )
}

export default AccountTypeImagesSlider
