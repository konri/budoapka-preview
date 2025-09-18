import React from 'react'
import { Pressable, View } from 'react-native'
import { MenuItemProps, menuItems } from '@components/Menu/menuItems'
import MenuItem from '@components/Menu/MenuItem'
import AccountSection from '@components/Menu/AccountSection'
import { useUserStore } from '@store/user'
import { UserRole } from '@config/model/userRole'
import { DrawerNavigationHelpers } from '@react-navigation/drawer/src/types'

interface DrawerContentProps {
  navigation: DrawerNavigationHelpers
}

const DrawerContent = ({ navigation }: DrawerContentProps) => {
  const { role } = useUserStore((state) => state)
  return (
    <View className="h-full bg-black">
      <View className="mx-2">
        <AccountSection />

        <View className="px-2 bg-black mt-5">
          {menuItems
            .filter(({ roles }) => roles?.includes(role as UserRole))
            .map((item: MenuItemProps) => (
              <MenuItem key={item.id} {...item} />
            ))}
        </View>
      </View>
    </View>
  )
}

export default DrawerContent
