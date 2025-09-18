import React, { useState } from 'react'
import { Image, Pressable, View } from 'react-native'
import Text from '@components/shared/Text'
import AddIcon from '@assets/icons/addIcon.svg'
import { useTranslation } from 'react-i18next'
import * as ImagePicker from 'expo-image-picker'
import { Spinner } from '@ui-kitten/components'
import { uploadFile, UploadFileResponse } from '@/services/user/uploadFile'
import { useUserStore } from '@store/user'
import { useMutation } from '@apollo/client'
import { UPDATE_PROFILE } from '@/apollo/queries/profile.schema'
import EditIcon from '@assets/icons/settings/edit.svg'
import Toast from 'react-native-toast-message'

interface ProfilePicturePickerProps {
  setLogoId: (image: string | null) => void
}

const ProfilePicturePicker = ({ setLogoId }: ProfilePicturePickerProps) => {
  const { t } = useTranslation()
  const [imageURI, setImageURI] = useState('')
  const [isImageLoading, setIsImageLoading] = useState(false)
  const [updatePicture] = useMutation(UPDATE_PROFILE)
  const profilePicture = useUserStore((state) => state.picture)
  const updateUserData = useUserStore((state) => state.updateUserData)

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

      uploadFile(image)
        .then(async (res: UploadFileResponse) => {
          setLogoId(res.id)
          updateUserData({ picture: res.filePath })
          setIsImageLoading(false)
          updatePicture({
            variables: {
              picture: res.filePreview || res.filePath,
            },
          }).catch((err) => console.error(err))
          Toast.show({
            type: 'success',
            text1: t('Settings.EditProfile.pictureSuccess'),
            position: 'bottom',
          })
        })
        .catch((err) => {
          setIsImageLoading(false)
          console.error(JSON.stringify(err))
        })
    }
  }

  return (
    <Pressable className="justify-center items-center mb-4" onPress={pickImage}>
      {imageURI || profilePicture ? (
        isImageLoading ? (
          <>
            <Image
              source={{ uri: imageURI || profilePicture || '' }}
              className="w-[120px] h-[120px] rounded-[8px] opacity-50"
            />
            <View className="absolute">
              <Spinner status={'warning'} />
            </View>
          </>
        ) : (
          <View>
            <Image
              source={{ uri: imageURI || profilePicture || '' }}
              className="w-[120px] h-[120px] rounded-[8px]"
            />
            <View className="absolute right-0 -bottom-2 w-9 h-9 bg-white rounded-[18px] shadow-[4px_4px_8px_0px_rgba(0,0,0,0.03)] border border-[#e2e2e2] inline-flex flex-col justify-center items-center">
              <EditIcon />
            </View>
          </View>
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
  )
}

export default ProfilePicturePicker
