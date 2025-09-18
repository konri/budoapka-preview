import QRIcon from '@assets/icons/QRIcon.svg'
import EditIcon from '@assets/icons/editIcon.svg'
import WarningIcon from '@assets/icons/emergencyIcon.svg'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import QRModal from '@components/QRModal/QRModal'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useAppStore } from '@store/app'
import { useCompanyStore } from '@store/company'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { useRouter } from 'expo-router'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { Image, Pressable, View } from 'react-native'

import { useTruncateName } from '@/services/useTruncateName'
interface AccountSectionProps {
  showUserDetails?: boolean
}
const AccountSection = ({ showUserDetails = true }: AccountSectionProps) => {
  const { picture, name, role } = useUserStore((state) => state)
  const { name: companyName } = useCompanyStore((state) => state)
  const { t } = useTranslation()
  const subscription = useSubscriptionCompanyStore((state) => state)
  const setIsQRModalOpen = useAppStore((state) => state.setIsQRModalOpen)
  const router = useRouter()
  const openQRScreen = () => {
    setIsQRModalOpen(true)
  }

  const openEditProfile = () => {
    router.navigate('/(withoutDrawer)/settings/editProfile')
  }

  const truncatedName = useTruncateName(name || '', 20)
  const truncatedCompanyName = useTruncateName(companyName || '', 20)
  return (
    <View className="w-full h-auto relative">
      <View className="flex-row justify-between p-20px">
        <Pressable onPress={openQRScreen}>
          <QRIcon fill="white" />
        </Pressable>
        <Pressable onPress={openEditProfile}>
          <EditIcon fill="white" />
        </Pressable>
      </View>

      {showUserDetails && (
        <View className="flex items-center justify-center">
          {picture && <MemberAvatar picture={picture} onClick={openQRScreen} />}
          <Text variant={TextVariantTypes.DEFAULT_17} className="text-white">
            {truncatedName}
          </Text>
          {role === UserRole.OWNER && (
            <Text variant={TextVariantTypes.DEFAULT_14} className="text-white">
              {truncatedCompanyName}
            </Text>
          )}
          {role === UserRole.OWNER && subscription?.expired && (
            <Pressable
              className="flex-row items-center justify-between"
              onPress={() => {
                router.navigate('/(withoutDrawer)/settings/subscription')
              }}
            >
              <WarningIcon width={18} height={18} className="m-2" />
              <Text variant={TextVariantTypes.ERROR_14}>
                {t('Settings.notActiveSubscription')}
              </Text>
            </Pressable>
          )}
        </View>
      )}
      <QRModal />
    </View>
  )
}

export default AccountSection
