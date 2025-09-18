import { useRouter } from 'expo-router'
import React, { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

import RemoveIcon from '../../../../assets/icons/settings/delete_forever.svg'
import Button from '../../../../components/Button/Button'
import CitiesOperate from '../../../../components/Settings/CitiesOperate'
import CompanyDetails from '../../../../components/Settings/CompanyDetails'
import Network from '../../../../components/Settings/Network'
import PersonalData from '../../../../components/Settings/PersonalData'
import ProfilePicture from '../../../../components/Settings/ProfilePicture'
import DismissKeyboardView from '../../../../components/shared/DismissKeyboardView'
import HeaderNav from '../../../../components/shared/HeaderNav'
import Text from '../../../../components/shared/Text'
import { UserRole } from '../../../../config/model/userRole'
import { useUserStore } from '../../../../store/user'
import DeleteAccountModal from '../deleteAccount'

const EditProfile = () => {
  const router = useRouter()
  const { t } = useTranslation()
  const companyDetailsRef = useRef(null)
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false)
  const handleSave = () => {
    if (companyDetailsRef.current) {
      ;(companyDetailsRef?.current as any)?.handleUpdateCompany()
    }
  }

  const role = useUserStore((state) => state.role)

  return (
    <View className="flex-1">
      {/* Scrollable content area */}
      <ScrollView 
        className="flex-1"
        contentContainerStyle={{
          paddingBottom: role === UserRole.OWNER ? 80 : 20, // Add padding for sticky button if owner
        }}
      >
        <ProfilePicture />
        <PersonalData />

        <View className="mx-2 mb-5 mt-4 rounded-[8px] bg-white border border-red-700">
          <Pressable
            onPress={() => setIsDeleteAccountModalOpen(true)}
            className="flex flex-row justify-between items-center p-5">
            <Text>{t('Settings.deleteAccount')}</Text>
            <RemoveIcon width={20} height={20} />
          </Pressable>
        </View>

        {role === UserRole.OWNER && (
          <CompanyDetails ref={companyDetailsRef} />
        )}

        <DeleteAccountModal
          isOpen={isDeleteAccountModalOpen}
          onClose={() => setIsDeleteAccountModalOpen(false)}
        />
      </ScrollView>

      {/* Sticky button at bottom for OWNER role */}
      {role === UserRole.OWNER && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-inactive px-4 py-3">
          <Button text={t('Settings.EditProfile.save')} onPress={handleSave} />
        </View>
      )}
    </View>
  )
}

export default EditProfile
