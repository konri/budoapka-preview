import NotificationListScreen from '@app/(withDrawer)/notifications/list'
import ChangePassword from '@app/(withDrawer)/settings/changePassword'
import ContactUs from '@app/(withDrawer)/settings/contactUs'
import EditProfile from '@app/(withDrawer)/settings/editProfile'
import Language from '@app/(withDrawer)/settings/language'
import LogoutModal from '@app/(withDrawer)/settings/logoutAccount'
import ShareScreen from '@app/(withDrawer)/settings/share'
import Subscription from '@app/(withDrawer)/settings/subscription'
import { OverviewProjectHeaderMenuItems } from '@components/Header/OverviewMenu'
import { Config } from "@config/appConfig";
import { useGlobalSearchParams, useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from 'react-i18next'
import { Linking, Pressable, SafeAreaView, ScrollView, Share, View } from 'react-native'

import NoProjects from '@components/shared/NoProjects'
import { SettingsHeaderMenuItems } from '@components/Header/SettingsMenu'
import Voucher from '@app/(withDrawer)/settings/voucher'

const Settings = () => {
  const router = useRouter()

  const params = useGlobalSearchParams()
  const tab = params.tab || OverviewProjectHeaderMenuItems.OVERVIEW

  const shareText = async (text: string) => {
    try {
      await Share.share({
        message: text,
      })
    } catch (error) {
      console.error('Error sharing:', error)
    }
  }

  const content = useMemo(() => {
    if (tab === SettingsHeaderMenuItems.EDIT_PROFILE) {
      return <EditProfile />
    }
    if (tab === SettingsHeaderMenuItems.CHANGE_PASSWORD) {
      return <ChangePassword />
    }
    if (tab === SettingsHeaderMenuItems.SUBSCRIPTION) {
      return <Subscription />
    }
    if (tab === SettingsHeaderMenuItems.ACTIVE_VOUCHER) {
      return <Voucher />
    }
    if (tab === SettingsHeaderMenuItems.SHARE) {
      return <ShareScreen />
    }
    if (tab === SettingsHeaderMenuItems.CONTACT_WITH_US) {
      return <ContactUs />
    }
    if (tab === SettingsHeaderMenuItems.NOTIFICATIONS) {
      return <NotificationListScreen />
    }
    if (tab === SettingsHeaderMenuItems.LANGUAGE) {
      return <Language />
    }
    if (tab === SettingsHeaderMenuItems.ABOUT_US) {
      Linking.openURL(Config.FRONTEND_URL)
      return <></>
    }
    if (tab === SettingsHeaderMenuItems.LOGOUT) {
      return <LogoutModal />
    }
    return <EditProfile />
  }, [tab])

  return (
    <SafeAreaView edges={['right', 'top', 'left']} className="w-full flex-1">
      {content}
    </SafeAreaView>
  )
}

export default Settings
