import React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import MenuButtonIcon from '@assets/icons/menuButton.svg'
import { useDrawerServiceContext } from '@components/DrawerService/DrawerServiceProvider'

interface MenuButtonProps {
  navigation: any
}

const MenuButton = ({ navigation }: MenuButtonProps) => {
  const openDrawer = () => {
    navigation?.toggleDrawer()
  }

  return (
    <Pressable onPress={openDrawer} className="w-[50px] h-[50px]">
      <MenuButtonIcon width={50} height={50} />
    </Pressable>
  )
}

export default MenuButton
