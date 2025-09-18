import DownloadIcon from '@assets/icons/downloadWitheIcon.svg'
import PDFIcon from '@assets/icons/pdfIcon.svg'
import CloseIcon from '@assets/icons/whiteCloseIcon.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Dimensions,
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  View,
} from 'react-native'
import Gallery, { GalleryRef } from 'react-native-awesome-gallery'
import Toast from 'react-native-toast-message'

import {
  getFileIcon,
  isImageFileByExtension,
  isPDFFile,
} from '@/services/renderFeedPhotos'
import { useTruncateName } from '@/services/useTruncateName'
import { usePdfStore } from '@/store/pdf'

interface GalleryProps {
  isOpen: boolean
  closeGallery: () => void
  initialIndex: number
}

const { height, width } = Dimensions.get('window')


const GalleryView = ({ isOpen, closeGallery, initialIndex }: GalleryProps) => {
    const setFileUri = usePdfStore((state) => state.setFileUri)
  
    const showPDF = (file: { uri: string }) => {
      closeGallery()
      setTimeout(() => {
        setFileUri(file.uri)
      }, 500)
    }

const renderGalleryItem = (
  file: { uri: string; name: string },
  thumbnail?: number,
) => {
  if (isPDFFile(file.uri) || isPDFFile(file.name)) {
    return (
      <Pressable
          onPress={() => showPDF(file)}
        >
      <View className="gap-4 items-center justify-center">
        <PDFIcon
          width={thumbnail ? thumbnail : 80}
          height={thumbnail ? 40 : 80}
        />
        {!thumbnail && <Text variant={TextVariantTypes.WHITE_17}>{t('Files.pdfShow')}</Text>}
      </View>
      </Pressable>
    )
  } else if (
    isImageFileByExtension(file.uri) ||
    isImageFileByExtension(file.name)
  ) {
    return (
      <Image
        source={{ uri: file.uri }}
        style={{
          width: thumbnail ? thumbnail : '100%',
          height: thumbnail ? 40 : '100%',
          resizeMode: thumbnail ? 'cover' : 'contain',
        }}
      />
    )
  }
  const icon = getFileIcon(file.name)

  return (
    <View className="h-80px w-80px items-center justify-center">
      <Image
        source={icon as any}
        style={{
          width: thumbnail ? thumbnail : 80,
          height: thumbnail ? 40 : 80,
        }}
      />
    </View>
  )
}
  const { t } = useTranslation()
  const photos = useUploadFilesStore((state) => state.selectedFiles)
  const ref = useRef<GalleryRef>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  const goPrev = () => {
    if (currentIndex > 0) {
      ref.current?.setIndex(currentIndex - 1)
    }
  }

  const goNext = () => {
    if (currentIndex < photos.length - 1) {
      ref.current?.setIndex(currentIndex + 1)
    }
  }

  const renderItem = ({ item }: { item: any }) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const name = useTruncateName(item.name, 27)
    return (
      <View className="container h-full max-w-[1280px] items-center justify-center">
        <View className="mt-8 h-[60px] w-full flex-row items-center justify-between px-6">
          <Text variant={TextVariantTypes.WHITE_17}>{name}</Text>
          {/*<Pressable onPress={() => handlePress(item)}>*/}
          {/*  <DownloadIcon width={24} height={24} />*/}
          {/*</Pressable>*/}
        </View>
        <View className="flex-1 w-full items-center justify-center">
          {renderGalleryItem(item)}
        </View>
      </View>
    )
  }

  return (
    <Modal visible={isOpen} animationType="slide">
      <View className="flex-1 bg-black backdrop-blur-sm">
        <SafeAreaView className="flex-1">
      <View className="flex-1 items-center justify-center bg-black">
        <View className="container h-full max-w-[1280px]">
          <Pressable className="self-end p-3" onPress={closeGallery}>
            <CloseIcon />
          </Pressable>

          <Gallery
            ref={ref}
            data={photos}
            renderItem={renderItem}
            initialIndex={initialIndex}
            onSwipeToClose={closeGallery}
            disableSwipeUp
            onIndexChange={(index) => setCurrentIndex(index)}
            containerDimensions={{ height: (height / 4) * 3, width }}
          />

          {/* Left arrow */}
          <View
            pointerEvents="box-none"
            className="absolute bottom-0 left-0 top-0 justify-center"
          >
            <Pressable
              onPress={goPrev}
              disabled={currentIndex === 0}
              hitSlop={20}
              accessibilityRole="button"
              accessibilityLabel="Previous"
              className="ml-2 rounded-full bg-white/15 p-3"
              style={{ opacity: currentIndex === 0 ? 0.35 : 1 }}
            >
              <Text
                variant={TextVariantTypes.WHITE_17}
                className="text-[28px] leading-[28px]"
              >
                ‹
              </Text>
            </Pressable>
          </View>

          {/* Right arrow */}
          <View
            pointerEvents="box-none"
            className="absolute bottom-0 right-0 top-0 items-end justify-center"
            style={{ width: 80, zIndex: 10 }}
          >
            <Pressable
              onPress={goNext}
              disabled={currentIndex === photos.length - 1}
              hitSlop={20}
              accessibilityRole="button"
              accessibilityLabel="Next"
              className="mr-2 rounded-full bg-white/15 p-3"
              style={{ opacity: currentIndex === photos.length - 1 ? 0.35 : 1 }}
            >
              <Text
                variant={TextVariantTypes.WHITE_17}
                className="text-[28px] leading-[28px]"
              >
                ›
              </Text>
            </Pressable>
          </View>

          <View className="w-full">
            <View className="flex-row">
              {photos.map((photo, index) => (
                <Pressable
                  className="mx-1 h-40px items-center justify-center bg-white"
                  style={{ width: currentIndex === index ? 40 : 20 }}
                  onPress={() => {
                    ref?.current?.setIndex(index)
                  }}
                >
                  {renderGalleryItem(photo, currentIndex === index ? 40 : 20)}
                </Pressable>
              ))}
            </View>
            <Text
              variant={TextVariantTypes.WHITE_17}
              className="mt-3 self-center"
            >
              {currentIndex + 1}/{photos.length}
            </Text>
          </View>
        </View>
      </View>
      </SafeAreaView>
      </View>
    </Modal>
  )
}

export default GalleryView
