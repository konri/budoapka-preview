import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React from 'react'
import { Pressable, View } from 'react-native'
import Checkbox from '@components/shared/Checkbox'

export interface FilterSelectorItem {
  id: string
  title: string
  component?: any
}

interface FilterSelectorProps {
  name: string
  items: FilterSelectorItem[]
  selectedIds: string[]
  onSelect: (id: string) => void
}

const FilterItemsSelector = ({
  name,
  items,
  selectedIds,
  onSelect,
}: FilterSelectorProps) => {
  return (
    <View>
      <View className="my-3 flex-row items-center justify-center">
        <Text variant={TextVariantTypes.DEFAULT_18}>{name}</Text>
        <View className="border-0.5 mx-5 h-0 flex-1 border-inactive" />
        <Text variant={TextVariantTypes.NEUTRAL_16}>{selectedIds.length}</Text>
      </View>
      <View className="my-2 w-full flex-col">
        {items.map((item) => {
          const selected = selectedIds.includes(item.id)
          return (
            <Pressable
              key={item.id}
              className="min-h-[40px] w-full flex-row items-center justify-between px-4 py-2"
              onPress={() => onSelect(item.id)}
            >
              {item.component ? (
                item.component
              ) : (
                <Text className={selected ? 'text-mainAccent' : ''}>
                  {item.title}
                </Text>
              )}
              <Checkbox isSelected={selected} />
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default FilterItemsSelector
