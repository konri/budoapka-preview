import React, { useState } from 'react'
import { Pressable, View, StyleSheet } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import ProjectColorPickerModal from '@components/CreateProject/ProjectColorPickerModal'

interface FilterColorSelectorProps {
  name: string
  color?: string
  onSelect: (id: string) => void
}

const CircleWithLine = () => {
  return (
    <View style={styles.container}>
      <View style={styles.circle}>
        <View style={styles.line} />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  circle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e2e2e2',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  line: {
    position: 'absolute',
    width: 32,
    height: 2,
    backgroundColor: 'red',
    transform: [{ rotate: '-45deg' }],
  },
})

const FilterColorSelector = ({
  name,
  color,
  onSelect,
}: FilterColorSelectorProps) => {
  const [showColorModal, setColorModal] = useState(false)
  return (
    <>
      <Pressable
        className="flex-row justify-between items-center my-3"
        onPress={() => setColorModal(true)}
      >
        <Text variant={TextVariantTypes.DEFAULT_18}>{name}</Text>
        {!color && <CircleWithLine />}
        {color && (
          <View
            className="h-32px w-32px rounded-[8px]"
            style={{ backgroundColor: color }}
          />
        )}
      </Pressable>
      <ProjectColorPickerModal
        isModalOpen={showColorModal}
        setIsModalOpen={setColorModal}
        currentColor={color || ''}
        setColor={onSelect}
      />
    </>
  )
}

export default FilterColorSelector
