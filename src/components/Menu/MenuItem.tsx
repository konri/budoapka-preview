import React from 'react'
import { Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { MenuItemProps } from './menuItems'
import { useTranslation } from 'react-i18next'
import { TextVariantTypes } from '@constants/textVariants'
import { Route, useRouter } from 'expo-router'
import { useAppStore } from '@store/app'
import { useGetScreenName } from '@components/Header'
import {useDrawerServiceContext} from "@components/DrawerService/DrawerServiceProvider";

const MenuItem = ({
  id,
  Icon,
  params,
  onClick,
  isDark = true,
  onRedirect,
}: MenuItemProps) => {
  const { t } = useTranslation()
  const {setDrawerOpen} = useDrawerServiceContext()
  const currentScreen = useGetScreenName()
  const router = useRouter()
  const setAddMemberAccountId = useAppStore(
    (state) => state.setAddMemberAccountId,
  )

  const itemLabel = t(`DrawerMenu.${id}`)
  const isActive = currentScreen === id.toUpperCase()

  const handleRedirect = () => {
    setAddMemberAccountId('')
    setTimeout(() => {
      setDrawerOpen(false)
    }, 100)
    onClick
      ? onClick()
      : router.push({ pathname: `/${id}/` as Route<string>, params })
    onRedirect?.()
  }

  return (
    <Pressable onPress={handleRedirect}>
      <View
        className={`h-[55px] flex-row items-center rounded-[8px] ${isActive ? 'bg-mainAccent' : ''}`}
      >
        <View className="w-[40px] h-[50px] flex items-center justify-center">
          <Icon width={25} height={25} />
        </View>
        <Text
          variant={TextVariantTypes.DEFAULT_16}
          className={isDark ? 'text-white' : 'text-black'}
        >
          {itemLabel}
        </Text>
      </View>
    </Pressable>
  )
}

export default MenuItem
