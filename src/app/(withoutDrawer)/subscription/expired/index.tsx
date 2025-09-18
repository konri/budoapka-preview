import React, { useCallback } from 'react'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useLocalSearchParams, useRouter } from 'expo-router'
import HeaderNav from '@components/shared/HeaderNav'
import SubscriptionExpired from '@components/SubscriptionExpired/SubscriptionExpired'

const Expired = () => {
  const router = useRouter()

  const {
    isCompanyExpired,
    companyId,
    projectId,
    projectName,
    companyName,
    logoPath,
  } = useLocalSearchParams<{
    isCompanyExpired: string
    companyId: string
    projectId: string
    projectName: string
    companyName: string
    logoPath: string
  }>()

  const goBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back()
    }
  }, [])

  console.log('pkb734 isCompanyExpired', isCompanyExpired, companyId, companyName, projectName)
  return (
    <View className="flex-1 w-full">
      <View className="flex-1">
        <View className="px-4">
          <HeaderNav label="" goBackCallback={goBack} />
        </View>
        <SubscriptionExpired
          isCompanyExpired={isCompanyExpired === 'true'}
          companyId={companyId}
          projectId={projectId}
          projectName={projectName}
          companyName={companyName}
          logoPath={logoPath}
        />
      </View>
    </View>
  )
}

export default Expired
