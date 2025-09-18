import React, { useEffect, useState } from 'react'
import Animated from 'react-native-reanimated'
import { Dimensions, ListRenderItemInfo, View, ViewToken } from 'react-native'

interface CardSliderProps<T> {
  data: Array<T>
  handleViewableItemsChanged: ({
    viewableItems,
  }: {
    viewableItems: ViewToken[]
  }) => void
  renderItemComponent: React.ComponentType<{ item: T }>
}

const CardSlider = <T,>({
  data,
  handleViewableItemsChanged,
  renderItemComponent: RenderItemComponent,
}: CardSliderProps<T>) => {
  const [screenData, setScreenData] = useState(Dimensions.get('window'))

  // Listen for orientation changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window)
    })

    return () => subscription?.remove()
  }, [])

  const { width } = screenData

  const renderItem = ({ item }: ListRenderItemInfo<T>) => {
    return (
      <View
        className="px-4"
        style={{
          width,
        }}
      >
        <RenderItemComponent item={item} />
      </View>
    )
  }

  return (
    <Animated.FlatList
      key={`cardslider-${width}`} // Force re-render when width changes
      data={data}
      renderItem={renderItem}
      horizontal
      pagingEnabled
      scrollEventThrottle={16}
      showsHorizontalScrollIndicator={false}
      snapToInterval={width}
      decelerationRate="fast"
      viewabilityConfig={{ itemVisiblePercentThreshold: 20 }}
      onViewableItemsChanged={handleViewableItemsChanged}
    />
  )
}

export default CardSlider
