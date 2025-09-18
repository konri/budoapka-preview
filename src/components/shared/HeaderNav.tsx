import React, { useCallback } from 'react'
import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import LeftArrowIcon from '@assets/icons/leftArrowIcon.svg'
import { TextVariantTypes } from '@constants/textVariants'
import { useRouter } from 'expo-router'
import CloseIcon from '@assets/icons/closeIcon.svg'

interface HeaderNavProps {
  label: string
  goBackCallback?: () => void
  closeCallback?: () => void
}

const HeaderNav = ({
  label,
  goBackCallback,
  closeCallback,
}: HeaderNavProps) => {
  const router = useRouter()
  const handleBackButton = useCallback(() => {
    goBackCallback?.()
  }, [])

  return (
    <View className="w-full flex justify-between items-center flex-row py-2">
      {router.canGoBack() && goBackCallback ? (
        <Pressable
          onPress={handleBackButton}
          className="w-10 h-10 justify-center items-start"
        >
          <LeftArrowIcon />
        </Pressable>
      ) : (
        <View />
      )}

      <Text variant={TextVariantTypes.DEFAULT_18} className="-ml-8 text-center">
        {label}
      </Text>
      {closeCallback ? (
        <Pressable
          onPress={closeCallback}
          className="w-10 h-10 justify-center items-start"
        >
          <CloseIcon />
        </Pressable>
      ) : (
        <View />
      )}
    </View>
  )
}

export default HeaderNav
