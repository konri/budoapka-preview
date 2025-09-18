import QRIcon from '@assets/icons/QRIcon.svg'
import PlusIcon from '@assets/icons/plusIcon.svg'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useAppStore } from '@store/app'
import { useUserStore } from '@store/user'
import { useRouter } from 'expo-router'
import React, { useCallback } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Dimensions, Image, Pressable, ScrollView, View } from "react-native";

const { width } = Dimensions.get('window')
interface NoProjectsProps {
  projectPage?: boolean
  refresh?: () => void
}
const NoProjects = ({ projectPage, refresh }: NoProjectsProps) => {
  const role = useUserStore((state) => state.role)
  const setIsOverviewImageLoaded = useAppStore((state) => state.setIsOverviewImageLoaded)
  const setIsQRModalOpen = useAppStore((state) => state.setIsQRModalOpen)

  const { t } = useTranslation()
  const router = useRouter()

  const getNoProjectsButtonContent = useCallback((): React.ReactNode => {
    if (role === UserRole.OWNER) {
      return (
          <View className="flex-row items-center justify-center gap-2">
            <PlusIcon />
            <Text variant={TextVariantTypes.WHITE_17}>{t('Overview.noProjects.addProject')}</Text>
          </View>
      )
    } else if (role !== UserRole.NEW_USER) {
      return <QRIcon fill='white' />
    }
  }, [role])

  const handleNoProjectsButtonPress = useCallback((): void => {
    if (role === UserRole.OWNER) {
      router.push('/createProject')
    } else if (role !== UserRole.NEW_USER) {
      setIsQRModalOpen(true)
    }
  }, [role])

  const getNoProjectsDescription = useCallback(() => {
    if (projectPage) {
      t('Overview.noProjectsBasedOnFilter')
    }
    if (role === UserRole.OWNER) {
      return (
          <Trans
              i18nKey="Overview.noProjectsOwner"
              components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
          />
      )
    } else if (role === UserRole.COOPERATOR) {
      return (
          <Trans
              i18nKey="Overview.noProjectsContractor"
              components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
          />
      )
    } else if (role === UserRole.CLIENT) {
      return (
          <Trans
              i18nKey="Overview.noProjectsClient"
              components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
          />
      )
    } else if (role !== UserRole.NEW_USER) {
      return (
          <Trans
              i18nKey="Overview.noProjectsClientContractor"
              components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
          />
      )
    }
  }, [role])

  return (
      <ScrollView
          contentContainerStyle={{ alignItems: 'center' }}
      >
        <Image
            source={require('@assets/img/noContent.webp')}
            style={{
              resizeMode: 'contain',
              width,
              maxWidth: 600,
              maxHeight: 350,
            }}
            onLoad={() => setIsOverviewImageLoaded(true)}
        />
        <Text className="p-7 text-center" variant={TextVariantTypes.DEFAULT_16}>
          {getNoProjectsDescription()}
        </Text>
        {!projectPage && (
            <Pressable
                className="mx-7 h-40px items-center justify-center self-stretch rounded-[8px] bg-mainAccent"
                onPress={handleNoProjectsButtonPress}>
              {getNoProjectsButtonContent()}
            </Pressable>
        )}
        {refresh && (
            <Pressable
                className="mx-7 mt-6 h-40px items-center justify-center self-stretch rounded-[8px] bg-mainAccent"
                onPress={refresh}>
              <Text variant={TextVariantTypes.WHITE_17}>{t('Overview.noProjects.refresh')}</Text>
            </Pressable>
        )}
      </ScrollView>
  )
}

export default NoProjects
