import React, { useCallback, useState } from 'react'
import { FlatList, Modal, Pressable, SafeAreaView, View } from 'react-native'
import CloseIcon from '@assets/icons/closeIcon.svg'
import Text from '@components/shared/Text'
import SmallCheckIcon from '@assets/icons/smallCheckIcon.svg'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import Divider from '@components/shared/Divider'
import { avatarColorPalette } from '@constants/colors'
import Checkbox from '@components/shared/Checkbox'

interface ProjectColorPickerModalProps {
  isModalOpen: boolean
  setIsModalOpen: (isOpen: boolean) => void
  setColor: (color: string) => void
  currentColor: string
}

interface ColorItemProps {
  id: string
  color: string
  isSelected: boolean
}

const ColorItem = ({ id, color, isSelected }: ColorItemProps) => {
  const { t } = useTranslation()

  return (
    <View className="justify-between items-center flex-row py-4">
      <View
        className={'rounded-10px h-20px w-60px'}
        style={{ backgroundColor: color }}
      />
      <Text variant={TextVariantTypes.DEFAULT_18}>
        {t(`CreateProject.ColorPicker.${id}`)}
      </Text>
      <Checkbox isSelected={isSelected} />
    </View>
  )
}

const ProjectColorPickerModal = ({
  isModalOpen,
  setIsModalOpen,
  currentColor,
  setColor,
}: ProjectColorPickerModalProps) => {
  const { t } = useTranslation()

  const [selectedColor, setSelectedColor] = useState(currentColor)

  const handleSelectColor = useCallback(() => {
    setColor(selectedColor)
    setIsModalOpen(false)
  }, [selectedColor, setColor, setIsModalOpen])

  return (
    <Modal animationType={'slide'} transparent visible={isModalOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <View className="flex-1 bg-white mx-5 rounded-20px justify-between items-center">
          <View className="py-4 justify-between h-full">
            <View className="px-5 justify-between">
              <View className="flex-row w-full justify-between items-center mb-4">
                <Text variant={TextVariantTypes.DEFAULT_18}>
                  {t('CreateProject.chooseColor')}
                </Text>
                <Pressable onPress={() => setIsModalOpen(false)}>
                  <CloseIcon />
                </Pressable>
              </View>

              <Divider />
            </View>

            <FlatList
              className="px-5"
              showsVerticalScrollIndicator={false}
              data={avatarColorPalette}
              renderItem={({ item, index }) => (
                <Pressable onPress={() => setSelectedColor(item.color)}>
                  <ColorItem
                    color={item.color}
                    id={item.id}
                    isSelected={selectedColor === item.color}
                  />
                  {index + 1 !== avatarColorPalette.length && <Divider />}
                </Pressable>
              )}
            />

            <View className="justify-between px-5">
              <Divider />

              <Pressable
                onPress={handleSelectColor}
                className="h-40px w-full justify-center items-center bg-mainAccent rounded-[8px] mt-4"
              >
                <SmallCheckIcon />
              </Pressable>
            </View>
          </View>
        </View>
              </SafeAreaView>
      </View>
    </Modal>
  )
}

export default ProjectColorPickerModal
