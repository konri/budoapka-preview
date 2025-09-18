import React, { useRef, useState, useEffect } from 'react'
import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from 'expo-camera'
import { View, Pressable, Platform, SafeAreaView } from 'react-native'
import { useAppStore } from '@store/app'
import Text from '@components/shared/Text'
import CloseIcon from '@assets/icons/closeIcon.svg'
import Toast from 'react-native-toast-message'
import { useTranslation } from 'react-i18next'
import {
  PinchGestureHandler,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'

const QRScanner = () => {
  const cameraRef = useRef<CameraView>(null)
  const { t } = useTranslation()
  const setIsQRScannerOpen = useAppStore((state) => state.setIsQRScannerOpen)
  const setAddMemberAccountId = useAppStore(
    (state) => state.setAddMemberAccountId,
  )
  const additionalCallbackOnQRScanned = useAppStore(
    (state) => state.additionalCallbackOnQRScanned,
  )

  const [zoom, setZoom] = useState(0)

  const handleClose = () => {
    if (additionalCallbackOnQRScanned) {
      additionalCallbackOnQRScanned()
      setTimeout(() => setIsQRScannerOpen(false), 300)
    } else {
      setIsQRScannerOpen(false)
    }
  }


  const [permission, requestPermission] = useCameraPermissions()

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission().then((res) => {
        if (!res.granted) {
          Toast.show({
            type: 'error',
            text1: t('QRScanner.cameraPermissionError'),
          })
          handleClose()
        }
      })
    }
  }, [permission, requestPermission, setIsQRScannerOpen, t])

  if (!permission?.granted) {
    return null
  }

  const handleQRScanned = (result: BarcodeScanningResult) => {
    console.log('handleQRScanned', result)
    setAddMemberAccountId(result.data)
    handleClose()
  }

  const onPinchGestureEvent = (nativeEvent) => {
    const scale = nativeEvent.nativeEvent.scale
    const velocity = nativeEvent.nativeEvent.velocity / 20

    let newZoom =
      velocity > 0
        ? zoom + scale * velocity * (Platform.OS === 'ios' ? 0.01 : 25)
        : zoom -
          scale * Math.abs(velocity) * (Platform.OS === 'ios' ? 0.02 : 50)

    if (newZoom < 0) newZoom = 0
    else if (newZoom > 0.5) newZoom = 0.5

    setZoom(newZoom)
  }

  return (
    <GestureHandlerRootView
      style={{ flex: 1, zIndex: 1000000 }}
      className="absolute w-full h-full bg-black"
    >
      <PinchGestureHandler onGestureEvent={onPinchGestureEvent}>
        <View
          className="absolute w-full h-full bg-black"
          style={{ zIndex: 10000 }}
        >
          <CameraView
            ref={cameraRef}
            onBarcodeScanned={handleQRScanned}
            zoom={zoom}
            style={{ flex: 1 }}
          />
          
          <SafeAreaView className="absolute z-50 top-0 right-0 flex-1 items-end">
            <Pressable
              className="bg-mainBg w-40px h-40px rounded-[16px] justify-center items-center"
              onPress={handleClose}
            >
              <CloseIcon />
            </Pressable>
          </SafeAreaView>
        </View>
      </PinchGestureHandler>
    </GestureHandlerRootView>
  )
}

export default QRScanner
