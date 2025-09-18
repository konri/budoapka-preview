import React, { useEffect, useRef, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { Drawer } from 'expo-router/drawer'
import MenuButton from '@components/Menu/MenuButton'
import DrawerContent from '@components/Menu/DrawerContent'
import SlideInAnimationView from '@components/shared/SlideInAnimationView'
import { useQuery } from '@apollo/client'
import {
  GET_MY_USER_DETAILS,
  GetMyUserDetailsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { useUserStore } from '@store/user'
import { useAppStore } from '@store/app'
import QRScanner from '@components/Members/QRScanner'
import CameraComponent from '@components/shared/CameraComponent'
import { usePdfStore } from '@store/pdf'
import PdfComponent from '@components/shared/PdfComponent'
import { useDrawerServiceContext } from '@components/DrawerService/DrawerServiceProvider'

const styles = StyleSheet.create({
  drawerStyle: {
    backgroundColor: 'transparent',
  },
})

interface LayoutWrapperProps {
  children: React.ReactNode
}

const LayoutWrapper = ({ children }: LayoutWrapperProps) => (
  <View className="w-full flex-1 flex-row">
    <View className="ml-0 flex-1 ">{children}</View>
  </View>
)
const Layout = () => {
  const { setDrawerOpen } = useDrawerServiceContext()
  const navigationDrawer = useRef<any>(null)
  const setUserIds = useUserStore((state) => state.setUserIds)
  const isOverviewImageLoaded = useAppStore(
    (state) => state.isOverviewImageLoaded,
  )

  const shouldShowLoginAnimation = useAppStore(
    (state) => state.shouldShowLoginAnimation,
  )
  const fileUri = usePdfStore((state) => state.fileUri)

  const { data: getMyUserDetailsData } =
    useQuery<GetMyUserDetailsQueryResponse>(GET_MY_USER_DETAILS, {
      fetchPolicy: 'no-cache',
    })
  const [isDataLoaded, setIsDataLoaded] = useState(false)

  useEffect(() => {
    if (getMyUserDetailsData?.getMyUserDetails) {
      setUserIds(
        getMyUserDetailsData.getMyUserDetails || { id: '', userId: '' },
      )
      if (isOverviewImageLoaded) {
        setIsDataLoaded(true)
      }
    }
  }, [getMyUserDetailsData, isOverviewImageLoaded])

  return (
    <>

      <LayoutWrapper>
        <Drawer
          backBehavior="history"
          screenOptions={({ navigation }) => ({
            drawerStyle: {
              ...styles.drawerStyle,
            },
            headerShown: false,
            overlayColor: 'black',
          })}
          screenListeners={{
            // Navigation state change events
            state: (e: any) => {
              // Called whenever navigation state changes
              console.log('Navigation state changed', e.data.state)
              
              // Check if drawer is open by examining the state
              const isOpen = e.data.state?.history?.some((item: any) => 
                item.type === 'drawer' && item.status === 'open'
              ) || false
            
              setDrawerOpen(isOpen)
            },
          }}
          drawerContent={({ navigation }) => {
            navigationDrawer.current = navigation
            return <DrawerContent navigation={navigation} />
          }}
        />
        {!!fileUri && <PdfComponent />}
        <View className="absolute bottom-20px left-10px">
          <MenuButton navigation={navigationDrawer?.current} />
        </View>
      </LayoutWrapper>
    </>
  )
}

export default Layout
