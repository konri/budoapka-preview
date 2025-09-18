import { useQuery } from '@apollo/client'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import ProjectFavouriteItem from '@components/OverviewScreen/ProjectFavouriteItem'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { router, useFocusEffect} from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Image, View, FlatList, RefreshControl, Dimensions, Platform } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import {
  FAVOURITE_PROJECTS,
  FavouriteProjectsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { isMobile } from '@/services/mobile.service'
import Button from '../Button/Button'

interface OverviewContentProps {
  projects: ProjectDTO[]
}

const FavProjectsContent = ({ projects }: OverviewContentProps) => {
  const { t } = useTranslation()
  const [refreshing, setRefreshing] = useState(false)
  const [screenData, setScreenData] = useState(Dimensions.get('window'))
  const insets = useSafeAreaInsets()

  const { notificationId } = useNotificationContext()

  // Listen for orientation changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window)
    })

    return () => subscription?.remove()
  }, [])

  const {
    data: favouriteProjectsData,
    loading: favouriteProjectsLoading,
    refetch: refetchFavouriteProjectsData,
  } = useQuery<FavouriteProjectsQueryResponse>(FAVOURITE_PROJECTS, {
    fetchPolicy: 'no-cache',
  })

  useEffect(() => {
    if (notificationId) {
      refetchFavouriteProjectsData()
    }
  }, [notificationId])

  useFocusEffect(
      useCallback(() => {
        refetchFavouriteProjectsData()
      }, [])
  )

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetchFavouriteProjectsData().then((result) => {
      setRefreshing(false)
    })
  }, [refetchFavouriteProjectsData])

  const [isImageLoading, setIsImageLoading] = useState(true)

  // Helper function to detect device type
  const isIPhone = useMemo(() => {
    const { width, height } = screenData
    const minDimension = Math.min(width, height)
    const maxDimension = Math.max(width, height)
    
    // iPhone characteristics: smaller screen, typically ratio closer to 16:9 or taller
    return minDimension < 500 || (maxDimension < 700)
  }, [screenData])

  const numColumns = useMemo(() => {
    const { width } = screenData
    
    // iPhone: Always 1 column
    if (isIPhone) {
      return 1
    }
    
    // iPad or other tablets: Calculate based on available width
    if (Platform.OS === 'ios' || width >= 768) {
      const itemMinWidth = 370 // Minimum width for each project item
      const padding = 24 // Total horizontal padding (3px * 2 sides * 4 for extra spacing)
      const availableWidth = width - padding
      const maxColumns = Math.floor(availableWidth / itemMinWidth)
      
      // Ensure at least 1 column, max reasonable number for large screens
      return Math.max(1, Math.min(maxColumns, 4))
    }
    
    // Default fallback for other platforms
    return width < 600 ? 1 : width < 900 ? 2 : 3
  }, [screenData, isIPhone])

  const itemWidth = useMemo(() => {
    const { width } = screenData
    
    if (isIPhone) {
      return width // Full width minus padding for iPhone
    }
    
    // For tablets, calculate width based on number of columns
    const padding = 24
    const availableWidth = width - padding
    return Math.floor(availableWidth / numColumns)
  }, [screenData, numColumns, isIPhone])

  return (
      <View className="flex-1 w-full px-3">
        {favouriteProjectsLoading ? (
            <View className="items-center justify-center">
              <Spinner size="large" status="basic" />
            </View>
        ) : (
            <View className="flex-1 w-full">
              {!favouriteProjectsData?.getMyFavouriteProjects.length ? (
                  <View className="w-full flex-col items-center justify-center ">
                    <View className="h-[300px] items-center justify-center">
                      {isImageLoading && <Spinner size="large" status="warning" />}
                      <Image
                          source={require('@assets/img/noContent.webp')}
                          style={{
                            resizeMode: 'contain',
                            maxWidth: 200,
                            maxHeight: 200,
                          }}
                          onLoad={() => setIsImageLoading(false)}
                      />
                      <Text className="w-full text-center" variant={TextVariantTypes.NEUTRAL_18}>
                        {t('Overview.noFavouriteProjects')}
                      </Text>
                      <Button
                        text={t('Overview.goToProjects')}
                        onPress={() => {
                          router.push('/projects')
                        }}
                      />
                    </View>
                  </View>
              ) : (
                  <FlatList<ProjectDTO>
                      key={`columns-${numColumns}`} // Force re-render when numColumns changes
                      data={favouriteProjectsData.getMyFavouriteProjects}
                      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                      keyExtractor={(item) => `${item.id}`} // Ensure unique keys for items
                      numColumns={numColumns} // Adjust columns based on viewMode
                      onEndReachedThreshold={0}
                      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 20, 100) }}
                      renderItem={({ item, index }) => {
                        return (
                            <View key={item.id} style={{ width: itemWidth }}>
                              <ProjectFavouriteItem {...item} refetch={refetchFavouriteProjectsData} />
                            </View>
                        )
                      }}
                  />
              )}
            </View>
        )}
      </View>
  )
}

export default FavProjectsContent
