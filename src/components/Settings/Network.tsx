import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Divider from '@components/shared/Divider'
import AddIcon from '@assets/icons/addIcon.svg'
import React from 'react'
import { useTranslation } from 'react-i18next'

const Network = () => {
  const { t } = useTranslation()

  return (
    <>
      <View className="flex flex-row justify-between items-center p-7">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t('Settings.EditProfile.network')}
        </Text>
        <View className="flex-1 ml-5 border-0.5 h-0 border-neutral" />
      </View>

      <View className="bg-white mx-7 px-4 rounded-2xl shadow-xl mb-7">
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.companyWebsite')}
          </Text>
          <Text>Sample Name</Text>
        </View>
        <Divider />
        <View className="flex flex-col justify-between p-4">
          <Text variant={TextVariantTypes.NEUTRAL_14}>
            {t('Settings.EditProfile.instagramProfile')}
          </Text>
          <Text>email@test.com</Text>
        </View>
        <Divider />
        <View className="flex flex-col justify-between p-4">
          <Pressable
            className="self-center"
            onPress={() => console.log('add network link')}
          >
            <AddIcon />
          </Pressable>
        </View>
      </View>
    </>
  )
}

export default Network
