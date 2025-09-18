import React, { useCallback, useState } from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Pressable, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import AddIcon from '@assets/icons/addIcon.svg'
import CitiesOperateModal from '@components/RegisterScreen/CitiesOperateModal'

interface CitiesOperateProps {
  citiesOperate: string[]
  setCitiesOperate: (citiesOperate: string[]) => void
}

const CitiesOperate = ({
  citiesOperate,
  setCitiesOperate,
}: CitiesOperateProps) => {
  const { t } = useTranslation()

  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = useCallback(() => {
    setIsModalOpen(true)
  }, [])

  return (
    <>
      <Text className="py-1" variant={TextVariantTypes.DEFAULT_14}>
        {t('Settings.EditProfile.citiesOperate')}*
      </Text>
      <View className="rounded-2xl  w-full items-center justify-center py-3 bg-white border border-inactive">
        <Pressable
          onPress={openModal}
          className="flex-row flex-wrap items-center justify-between px-2"
        >
          <View className="mx-2">
            <AddIcon />
          </View>
          {citiesOperate.map((city) => (
            <View
              key={city}
              className="border bg-white border-inactive flex-grow  mx-2 px-2 py-1 rounded-[8px] mt-2 items-center"
            >
              <Text>{t(city)}</Text>
            </View>
          ))}
        </Pressable>
      </View>

      <CitiesOperateModal
        isModalOpen={isModalOpen}
        setCitiesOperate={setCitiesOperate}
        closeModal={() => setIsModalOpen(false)}
      />
    </>
  )
}

export default CitiesOperate
