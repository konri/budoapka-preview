import React, { useState } from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { View } from 'react-native'
import { useTranslation } from 'react-i18next'
import ProfilePicturePicker from '@components/Settings/ProfilePicturePicker'

const ProfilePicture = () => {
  const { t } = useTranslation()

  const [profilePictureId, setProfilePictureId] = useState<string | null>(null)
  return (
    <View className="w-full">
      <View className="w-full flex flex-row justify-between items-center px-2 pb-7">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          {t('Settings.EditProfile.profilePicture')}
        </Text>

        <View className="flex-1 ml-5 border-0.5 h-0 border-neutral" />
      </View>

      <ProfilePicturePicker setLogoId={setProfilePictureId} />
    </View>
  )
}

export default ProfilePicture
