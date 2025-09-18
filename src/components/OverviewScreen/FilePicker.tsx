import React, { useCallback, useMemo, useState } from 'react'
import { ActivityIndicator, Image, Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'
import AttachFileIcon from '@assets/icons/attachFileIcon.svg'
import CameraIcon from '@assets/icons/cameraIcon.svg'
import * as DocumentPicker from 'expo-document-picker'
import { uploadFile, UploadFileResponse } from '@/services/user/uploadFile'
import TrashIcon from '@assets/icons/grayTrashIcon.svg'
import Colors from '@constants/colors'
import { SelectedFileState, useUploadFilesStore } from '@store/uploadFiles'
import { useAppStore } from '@store/app'
import { useActionSheet } from '@expo/react-native-action-sheet'
import * as ImagePicker from 'expo-image-picker'
import GalleryView from '@components/OverviewScreen/GalleryView'
import {
  getFileIcon,
  isImageFileByExtension,
  isPDFFile,
} from '@/services/renderFeedPhotos'
import PDFIcon from '@assets/icons/pdfIcon.svg'
import { usePdfStore } from '@store/pdf'
import { Spinner } from '@ui-kitten/components'

interface FilePickerProps {
  setIsOpen: (isOpen: boolean) => void
  selectionImageLimit?: number
  onlyImages?: boolean
}

const FilePicker = ({
  setIsOpen,
  selectionImageLimit = 15,
  onlyImages = false,
}: FilePickerProps) => {
  const { t } = useTranslation()

  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)

  const { showActionSheetWithOptions } = useActionSheet()

  const selectedFiles = useUploadFilesStore((state) => state.selectedFiles)
  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const setSingleFileId = useUploadFilesStore((state) => state.setSingleFileId)
  const removeSelectedFile = useUploadFilesStore(
    (state) => state.removeSelectedFile,
  )

  const isFullySelected = useMemo(() => {
    return selectedFiles.length >= selectionImageLimit
  }, [selectedFiles, selectionImageLimit])

  const setIsCameraOpen = useAppStore((state) => state.setIsCameraOpen)
  const setPdfFileUri = usePdfStore((state) => state.setFileUri)

  const openDocumentPicker = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: true,
      type: ['image/*', 'application/pdf'],
    })

    if (!result.canceled) {
      const files = result.assets.map((file) => ({
        name: file.name,
        uri: file.uri,
        id: '',
      }))

      addFiles(files)

      result.assets.forEach((file) => {
        uploadFile(file).then((res: UploadFileResponse) => {
          setSingleFileId(file.uri, res.id)
        })
      })
    }
  }

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.6,
      allowsMultipleSelection: true,
      selectionLimit: selectionImageLimit,
    })

    if (!result.canceled) {
      const files = result.assets.map((file) => ({
        name: file.fileName || 'file',
        uri: file.uri,
        id: '',
      }))

      addFiles(files)

      result.assets.forEach((file) => {
        uploadFile(file).then((res: UploadFileResponse) => {
          setSingleFileId(file.uri, res.id)
        })
      })
    }
  }

  const openActionSheet = useCallback(() => {
    const cancelButtonIndex = 4
    const options = [
      t('Overview.PostUpdate.takePhoto'),
      // t('Overview.PostUpdate.takeVideo'),
      t('Overview.PostUpdate.showLibrary'),
      t('Overview.PostUpdate.uploadFiles'),
      t('Overview.PostUpdate.cancel'),
    ]

    showActionSheetWithOptions(
      { options, useModal: true, cancelButtonIndex },
      (i?: number) => {
        switch (i) {
          case 0:
            openCamera()
            break
          // case 1:
          //   console.log('take video')
          //   break
          case 1:
            void pickImage()
            break
          case 2:
            void openDocumentPicker()
            break
          case cancelButtonIndex:
            console.log('cancel')
            break
          default:
            console.log('action not found in action sheet')
        }
      },
    )
  }, [])

  const openCamera = () => {
    setIsCameraOpen(true, (file) => {
      console.log('file', file)
      if (file) {
        const name = `photo_camera_${new Date().toLocaleDateString()}`
        const parsedFile = {
          ...file,
          name,
          fileName: name,
        }
        uploadFile(parsedFile).then((res: UploadFileResponse) => {
          setSingleFileId(file.uri, res.id)
        })

        addFiles([parsedFile])
      }
      setIsOpen(true)
    })
    setIsOpen(false)
  }

  const openGallery = useCallback((index: number) => {
    setInitialGalleryItemIndex(index)
    setIsGalleryOpen(true)
  }, [])

  const getFileItem = (file: SelectedFileState, index: number) => {
    const renderThumbnail = () => {
      if (isPDFFile(file.uri) || isPDFFile(file.name)) {
        return (
          <View className="items-center justify-center w-80px h-80px">
            <PDFIcon width={30} height={30} />
          </View>
        )
      } else if (
        isImageFileByExtension(file.uri) ||
        isImageFileByExtension(file.name)
      ) {
        return (
          <Image
            source={{ uri: file.uri }}
            style={{
              width: 80,
              height: 80,
            }}
          />
        )
      }
      const icon = getFileIcon(file.name)

      return (
        <View className="items-center justify-center w-80px h-80px">
          <Image
            source={icon as any}
            style={{
              width: 30,
              height: 30,
            }}
          />
        </View>
      )
    }
    const handlePress = () => {
      if (!isPDFFile(file.uri)) {
        openGallery(index)
      }
    }

    return (
      <View
        key={file.uri}
        className="overflow-hidden pr-4 my-2 h-80px rounded-10px border-0.5 border-neutral w-full flex-row justify-between items-center"
      >
        <View className="flex-row items-center">
          {!file.id && (
            <View className="flex justify-center items-center absolute z-40 left-0 top-0 bg-a-gray w-80px h-80px">
              <Spinner size="sm" />
            </View>
          )}
          <Pressable onPress={handlePress}>{renderThumbnail()}</Pressable>
          <Text
            variant={TextVariantTypes.DEFAULT_14}
            className="ml-1 max-w-[90%]"
          >
            {file.name.slice(0, 20)}
          </Text>
        </View>
        <Pressable onPress={() => removeSelectedFile(file.uri)}>
          <TrashIcon fill={Colors.inactive} />
        </Pressable>
      </View>
    )
  }

  return (
    <>
      <Text>{t('Overview.PostUpdate.uploadFiles')}</Text>
      {onlyImages && (
        <View className="w-full flex-row justify-between my-2">
          <Pressable
            onPress={pickImage}
            className="h-40px w-full border-1 border-neutral justify-center items-center bg-white rounded-[8px]"
            disabled={isFullySelected}
          >
            <View className="justify-center items-center">
              <CameraIcon />
            </View>
          </Pressable>
        </View>
      )}
      {!onlyImages && (
        <View className="w-full flex-row justify-between my-2">
          <Pressable
            onPress={openActionSheet}
            className="h-40px w-[45%] border-1 border border-neutral justify-center items-center bg-white rounded-[8px]"
          >
            <View className="justify-center items-center">
              <AttachFileIcon />
            </View>
          </Pressable>
          <Pressable
            onPress={openCamera}
              className="h-40px w-[45%] border-1 border border-neutral justify-center items-center bg-white rounded-[8px]"
          >
            <View className="justify-center items-center">
              <CameraIcon />
            </View>
          </Pressable>
        </View>
      )}

      <View className="mb-14">{selectedFiles.map(getFileItem)}</View>

      {isGalleryOpen && (
        <GalleryView
          isOpen={isGalleryOpen}
          closeGallery={() => setIsGalleryOpen(false)}
          initialIndex={initialGalleryItemIndex}
        />
      )}
    </>
  )
}

export default FilePicker
