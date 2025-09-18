import React, { useState } from 'react'
import Text from '@components/shared/Text'
import { Pressable, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import ProjectColorPickerModal from '@components/CreateProject/ProjectColorPickerModal'

interface CreateProjectColorPickerProps {
  color: string
  setColor: (color: string) => void
}

const CreateProjectColorPicker = ({
  color,
  setColor,
}: CreateProjectColorPickerProps) => {
  const { t } = useTranslation()

  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <View className="justify-between items-center my-6 flex-row">
        <Text>{t('CreateProject.projectColor')}</Text>
        <Pressable onPress={() => setIsModalOpen(true)}>
          <View
            className="h-40px w-40px rounded-[8px]"
            style={{ backgroundColor: color }}
          />
        </Pressable>
      </View>
      <ProjectColorPickerModal
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        currentColor={color}
        setColor={setColor}
      />
    </>
  )
}

export default CreateProjectColorPicker
