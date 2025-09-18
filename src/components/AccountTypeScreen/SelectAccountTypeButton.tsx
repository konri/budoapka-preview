import React from 'react'
import { Dimensions, Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'

const { width } = Dimensions.get('window')

interface SelectAccountTypeButtonProps {
  handleSelect: () => void
}

const SelectAccountTypeButton = ({
  handleSelect,
}: SelectAccountTypeButtonProps) => {
  const { t } = useTranslation()

  return (
    <Pressable onPress={handleSelect} className="mb-2">
      <View
        className={
          'max-w-600px h-40px bg-mainAccent rounded-[8px] justify-center items-center'
        }
        style={{ width: width * 0.8 }}
      >
        <Text variant={TextVariantTypes.WHITE_17}>
          {t('Register.AccountType.select')}
        </Text>
      </View>
    </Pressable>
  )
}

export default SelectAccountTypeButton
