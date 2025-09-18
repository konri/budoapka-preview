import React from 'react'
import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Checkbox from '@components/shared/Checkbox'

interface FilterBoolSelectorProps {
  name: string
  selected?: boolean
  onSelect: (val: boolean) => void
}

const FilterBoolSelector = ({
  name,
  selected,
  onSelect,
}: FilterBoolSelectorProps) => {
  return (
    <>
      <Pressable
        className="flex-row justify-between items-center my-3"
        onPress={() => onSelect(!selected)}
      >
        <Text variant={TextVariantTypes.DEFAULT_18}>{name}</Text>
        <Checkbox isSelected={!!selected} />
      </Pressable>
    </>
  )
}

export default FilterBoolSelector
