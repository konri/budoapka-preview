import React, { useCallback } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useRouter } from 'expo-router'
import HeaderNav from '@components/shared/HeaderNav'
import { useTranslation } from 'react-i18next'
import PersonalData from '@components/Settings/PersonalData'
import CompanyDetails from '@components/Settings/CompanyDetails'
import CitiesOperate from '@components/Settings/CitiesOperate'
import ProfilePicture from '@components/Settings/ProfilePicture'
import { useUserStore } from '@store/user'
import { UserRole } from '@config/model/userRole'
import Text from '@components/shared/Text'
import RemoveIcon from '@assets/icons/settings/delete_forever.svg'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import DismissKeyboardView from '@components/shared/DismissKeyboardView'
import Network from '@components/Settings/Network'

const EditProfile = () => {
  const router = useRouter()
  const { t } = useTranslation()

  const role = useUserStore((state) => state.role)

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  return (
    <DismissKeyboardView>
      <KeyboardAwareScrollView>
        <SafeAreaView
          className="flex-1 w-full"
          edges={['right', 'top', 'left']}
        >
          <View className="px-7">
            <HeaderNav
              label={t('Settings.editProfile')}
              goBackCallback={goBack}
            />
          </View>
          <View className="h-full">
            <ProfilePicture />

            <PersonalData />

            {role === UserRole.OWNER && <CompanyDetails />}

            <View className="bg-white mx-7 mt-4 px-4 rounded-2xl shadow-xl mb-5">
              <Pressable
                onPress={() => router.push('/settings/deleteAccount')}
                className="flex flex-row justify-between"
              >
                <Text className="p-5">{t('Settings.deleteAccount')}</Text>
                <RemoveIcon className="m-5" />
              </Pressable>
            </View>
          </View>
        </SafeAreaView>
      </KeyboardAwareScrollView>
    </DismissKeyboardView>
  )
}

export default EditProfile
