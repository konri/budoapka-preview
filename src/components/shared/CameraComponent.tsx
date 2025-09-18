import React, { useRef, useState, useEffect } from 'react'
import {
  CameraView,
  useCameraPermissions,
  CameraCapturedPicture,
} from 'expo-camera'
import { View, Pressable, Image, Platform } from 'react-native'
import { useAppStore } from '@store/app'
import Text from '@components/shared/Text'
import CloseIcon from '@assets/icons/closeIcon.svg'
import Toast from 'react-native-toast-message'
import { useTranslation } from 'react-i18next'
import {
  PinchGestureHandler,
  GestureHandlerRootView,
} from 'react-native-gesture-handler'

const CameraComponent = () => {
  const cameraRef = useRef<CameraView>(null)
  const { t } = useTranslation()
  const setIsCameraOpen = useAppStore((state) => state.setIsCameraOpen)
  const additionalCallbackOnPhotoDone = useAppStore(
      (state) => state.additionalCallbackOnPhotoDone,
  )

  const [photo, setPhoto] = useState<CameraCapturedPicture | null>(null)
  const [zoom, setZoom] = useState(0)
  const [permission, requestPermission] = useCameraPermissions()

  const handleClose = () => {
    if (additionalCallbackOnPhotoDone) {
      additionalCallbackOnPhotoDone(photo)
    }
    setIsCameraOpen(false)
  }

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission().then((res) => {
        if (!res.granted) {
          Toast.show({
            type: 'error',
            text1: t('QRScanner.cameraPermissionToTakePictureError'),
          })
          handleClose()
        }
      })
    }
  }, [permission, requestPermission, setIsCameraOpen, t])

  if (!permission?.granted) {
    return null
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

  const takePicture = async () => {
    if (cameraRef.current) {
      const res = await cameraRef.current.takePictureAsync({
        skipProcessing: true,
        quality: 0.7,
      })
      setPhoto(res)
    }
  }

  return (
      <GestureHandlerRootView
          style={{ flex: 1, zIndex: 1000000 }}
          className="absolute w-screen h-screen bg-black"
      >
        <PinchGestureHandler onGestureEvent={onPinchGestureEvent}>
          <View
              className="absolute w-screen h-screen bg-black"
              style={{ zIndex: 10000 }}
          >
            {!photo && (
                <CameraView ref={cameraRef} zoom={zoom} style={{ flex: 1 }} />
            )}
            {!photo && (
                <View className="h-screen w-full absolute top-0 left-0 bg-transparent justify-between items-center">
                  <Pressable
                      className="absolute z-50 right-5% top-10% bg-mainBg w-40px h-40px rounded-[16px] justify-center items-center"
                      onPress={handleClose}
                  >
                    <CloseIcon />
                  </Pressable>

                  <Pressable
                      onPress={takePicture}
                      className="absolute z-50 bottom-10% bg-mainBg w-80px h-80px rounded-full justify-center items-center"
                  />
                </View>
            )}
            {photo && (
                <View className="flex-1 justify-between items-center z-50">
                  <Pressable
                      className="absolute z-50 right-5% top-10% bg-mainBg w-40px h-40px rounded-[16px] justify-center items-center"
                      onPress={() => setPhoto(null)}
                  >
                    <CloseIcon />
                  </Pressable>
                  <Image
                      source={photo}
                      className="absolute top-0 left-0 right-0 w-screen h-screen"
                  />
                  <Pressable
                      className="absolute bottom-[40px] z-10 bg-mainBg w-90% h-40px rounded-[16px] justify-center items-center"
                      onPress={handleClose}
                  >
                    <Text>{t('Overview.PostUpdate.acceptPhoto')}</Text>
                  </Pressable>
                </View>
            )}
          </View>
        </PinchGestureHandler>
      </GestureHandlerRootView>
  )
}

export default CameraComponent