import React, { useCallback, useState } from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Pressable, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import AddIcon from '@assets/icons/addIcon.svg'
import CitiesOperateModal from '@components/Settings/CitiesOperateModal'
import { useCompanyStore } from '@store/company'

const CitiesOperate = () => {
  const { t } = useTranslation()

  const cityOperate = useCompanyStore((state) => state.cityOperate)
  console.log('cityOperate', cityOperate)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const openModal = useCallback(() => {
    setIsModalOpen(true)
  }, [])

  return (
      <>
        <View className="flex px-2">
          <View className="flex flex-row items-center justify-between py-4">
            <Text variant={TextVariantTypes.DEFAULT_16}>
              {t('Settings.EditProfile.citiesOperate')}
            </Text>
            <View className="flex-1 ml-5 border-0.5 h-0 border-neutral" />
          </View>
          <View className="rounded-[8px] w-full items-center justify-center py-3 bg-white border border-inactive">
            <View className="flex-row flex-wrap items-center justify-between px-2">
              <Pressable onPress={openModal} className="mx-2">
                <AddIcon />
              </Pressable>
              {cityOperate.map((city) => (
                  <View
                      key={city}
                      className="border bg-white border-neutral flex-grow  mx-2 px-2 py-1 rounded-[8px] mt-2 items-center"
                  >
                    <Text>{t(city)}</Text>
                  </View>
              ))}
            </View>
          </View>
        </View>

        <CitiesOperateModal
            isModalOpen={isModalOpen}
            closeModal={() => setIsModalOpen(false)}
        />
      </>
  )
}

export default CitiesOperate
