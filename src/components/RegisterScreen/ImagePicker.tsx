import React, { useCallback, useEffect, useState } from 'react'
import { Image, Pressable, View } from 'react-native'
import { TextVariantTypes } from '@constants/textVariants'
import Text from '@components/shared/Text'
import AddIcon from '@assets/icons/addIcon.svg'
import { useTranslation } from 'react-i18next'
import * as ImagePicker from 'expo-image-picker'
import TrashIcon from '@assets/icons/trashIcon.svg'
import { Spinner } from '@ui-kitten/components'
import { uploadFile, UploadFileResponse } from '@/services/user/uploadFile'

interface LogoPickerProps {
  logoId: string | null
  imagePreview?: string
  setLogoId: (image: string | null) => void
  setLogoRes?: (image: UploadFileResponse | null) => void
  uploading?: (uploading: boolean) => void
  showLabel?: boolean
}

const LogoPicker = ({
  logoId,
  setLogoId,
  imagePreview,
  setLogoRes,
  uploading,
  showLabel = true,
}: LogoPickerProps) => {
  const { t } = useTranslation()
  const [imageURI, setImageURI] = useState('')
  const [isImageLoading, setIsImageLoading] = useState(false)

  useEffect(() => {
    if (imagePreview) {
      setImageURI(imagePreview)
    }
  }, [imagePreview])

  const handleDeleteImage = useCallback(() => {
    setImageURI('')
    setLogoId(null)
    setLogoRes?.(null)
  }, [])

  useEffect(() => {
    uploading?.(isImageLoading)
  }, [isImageLoading])

  const pickImage = async () => {
    const imagePickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    })

    if (!imagePickerResult.canceled) {
      const image = imagePickerResult.assets[0]
      setImageURI(imagePickerResult.assets[0].uri)
      setIsImageLoading(true)

      uploadFile(image).then((res: UploadFileResponse) => {
        setLogoId(res.id)
        setLogoRes?.(res)
        setIsImageLoading(false)
      })
    }
  }

  return (
    <View>
      {showLabel && (
        <Text variant={TextVariantTypes.INPUT_LABEL}>
          {t('Register.AccountType.CompanyOwner.logo')}
        </Text>
      )}
      <Pressable
        className="h-90px rounded-[20px] border border-lightNeutral bg-white justify-center items-center mb-4"
        onPress={pickImage}
        disabled={!!logoId}
      >
        {imageURI ? (
          isImageLoading ? (
            <>
              <Image
                source={{ uri: imageURI }}
                className="w-80px h-80px rounded-[20px] opacity-50"
              />
              <View className="absolute">
                <Spinner status={'warning'} />
              </View>
            </>
          ) : (
            <>
              <Image
                source={{ uri: imageURI }}
                className="w-80px h-80px rounded-[20px]"
              />
              <Pressable
                className={'absolute right-[20%]'}
                onPress={handleDeleteImage}
              >
                <TrashIcon />
              </Pressable>
            </>
          )
        ) : (
          <>
            <AddIcon />
            <Text className="text-small14">
              {t('Register.AccountType.CompanyOwner.addImage')}
            </Text>
          </>
        )}
      </Pressable>
    </View>
  )
}

export default LogoPicker
