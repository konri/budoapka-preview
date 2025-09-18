import { Modal, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import { useTranslation } from 'react-i18next'
import Text from '@components/shared/Text'
import Divider from '@components/shared/Divider'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { cities } from '@/constants/cities'
import RadioSelectedIcon from '@assets/icons/radioSelected.svg'
import RadioNotSelectedIcon from '@assets/icons/radioNotSelected.svg'
import SmallCheckIcon from '@assets/icons/smallCheckIcon.svg'
import AddIcon from '@assets/icons/addIcon.svg'
import InputWithLabel from '@components/shared/InputWithLabel'
import { TextVariantTypes } from '@constants/textVariants'
import Colors from '@constants/colors'
import { useCompanyStore } from '@store/company'
import { useMutation } from '@apollo/client'
import { UPDATE_COMPANY } from '@/apollo/queries/company.schema'
import { Spinner } from '@ui-kitten/components'

interface CitiesOperateModalProps {
  isModalOpen: boolean
  closeModal: () => void
}

const CitiesOperateModal = ({
                              isModalOpen,
                              closeModal,
                            }: CitiesOperateModalProps) => {
  const { t } = useTranslation()
  const [searchCity, setSearchCity] = useState('')

  const updateCompany = useCompanyStore((state) => state.updateCompany)
  const cityOperate = useCompanyStore((state) => state.cityOperate)

  const [selectedCities, setSelectedCities] = useState<string[]>([])
  const [isInputVisible, setIsInputVisible] = useState(false)
  const [newCity, setNewCity] = useState('')
  const [customCities, setCustomCities] = useState<string[]>([])

  const allCities = useMemo(() => [...customCities, ...cities], [customCities])
  const isAddCityDisabled = useMemo(
      () => allCities.includes(newCity) || !newCity,
      [allCities, newCity],
  )

  useEffect(() => {
    if (cityOperate.length) {
      setSelectedCities(cityOperate)
      setCustomCities(cityOperate.filter((city) => !cities.includes(city)))
    }
  }, [cityOperate])

  const handleClick = useCallback(
      (city: string) => {
        if (selectedCities.includes(city)) {
          const filteredCities = selectedCities.filter(
              (currCity: string) => currCity !== city,
          )
          setSelectedCities(filteredCities)
        } else {
          setSelectedCities([...selectedCities, city])
        }
      },
      [selectedCities],
  )

  const handleAddCustomCity = useCallback(() => {
    setSelectedCities([...selectedCities, newCity])
    setCustomCities([...customCities, newCity])
    setNewCity('')
    setIsInputVisible(false)
  }, [newCity, selectedCities, customCities])

  const handleConfirm = useCallback(() => {
   updateCompany({
      cityOperate: selectedCities,
    })
    closeModal()
  }, [selectedCities])

  const getCitiesListJSX = useCallback(() => {
    const searchedCities = allCities.filter((city) =>
      city.toLowerCase().includes(searchCity.toLowerCase()),
    )
    if (searchedCities.length === 0) {
      return (
        <Pressable
          onPress={() => setIsInputVisible(true)}
          className="flex w-full flex-row justify-between py-3"
        >
          <Text className="ml-5">{t('Settings.EditProfile.noCityFound')}</Text>
        </Pressable>
      )
    }
    return searchedCities.map((city, index) => (
      <React.Fragment key={city}>
        <Pressable
          onPress={() => handleClick(city)}
          className="flex w-full flex-row justify-between py-3"
        >
          <Text className="ml-5">{t(city)}</Text>
          {selectedCities.includes(city) ? (
            <View className="mr-5 rounded-full border border-lightNeutral ">
              <RadioSelectedIcon />
            </View>
          ) : (
            <View className="mr-5 rounded-full border border-lightNeutral ">
              <RadioNotSelectedIcon />
            </View>
          )}
        </Pressable>
        {index !== allCities.length - 1 && (
          <View className="mx-5">
            <Divider />
          </View>
        )}
      </React.Fragment>
    ))
  }, [selectedCities, allCities, searchCity])

  const getAddNewCityJSX = useCallback(() => {
    return isInputVisible ? (
      <View className="mt-5 w-full px-4">
        <InputWithLabel
          inputLabel={t('Settings.EditProfile.addCity')}
          value={newCity}
          handleValueChange={setNewCity}
        />
        <Pressable
          disabled={isAddCityDisabled}
          onPress={handleAddCustomCity}
          className="mt-3 h-40px items-center justify-center rounded-[8px] bg-mainAccent"
          style={{
            backgroundColor: isAddCityDisabled
              ? Colors.inactive
              : Colors.mainAccent,
          }}
        >
          <Text variant={TextVariantTypes.WHITE_14}>
            {t('Settings.EditProfile.addCity')}
          </Text>
        </Pressable>
      </View>
    ) : (
      <Pressable
        onPress={() => setIsInputVisible(true)}
        className="mt-5 w-full px-4"
      >
        <View className="w-full items-center justify-center rounded-xl border border-inactive p-2">
          <AddIcon />
        </View>
      </Pressable>
    )
  }, [isInputVisible, newCity, isAddCityDisabled])

  return (
    <Modal animationType="slide" transparent visible={isModalOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
          {/* Main content container */}
          <View className="flex-1">
            {/* Scrollable content area */}
            <ScrollView
              className="scrollbar-hide w-full flex-1"
              contentContainerStyle={{
                paddingBottom: 80, // Add padding for the sticky button
                width: '100%',
                alignItems: 'center',
              }}
            >
              <View className="w-full rounded-[8px] lg:w-[600px] lg:px-0 lg:px-[24px] lg:py-3">
                <View className="rounded-[8px] border border-inactive bg-white px-4 py-4">
                  <View className="px-5">
                    <Text className="pb-3">
                      {t('Settings.EditProfile.citiesOperate')}
                    </Text>
                    <Divider />
                  </View>
                  {getAddNewCityJSX()}
                  <View className="my-3 pl-3 pr-3">
                    <InputWithLabel
                      inputLabel={t('Settings.EditProfile.searchCity')}
                      value={searchCity}
                      handleValueChange={setSearchCity}
                    />
                  </View>
                  {getCitiesListJSX()}
                  <Divider />
                </View>
              </View>
            </ScrollView>
            
            {/* Sticky button at bottom */}
            <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-inactive px-4 py-3">
              <Pressable
                onPress={handleConfirm}
                className="h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent lg:mx-auto lg:w-[400px]"
              >
                <SmallCheckIcon />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  )

}

export default CitiesOperateModal
