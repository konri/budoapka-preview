import { useQuery } from '@apollo/client'
import NotificationListScreen from '@app/(withDrawer)/notifications/list'
import { INVITATION_LOCAL_STORAGE_KEY } from '@app/invitation/[id]'
import { OverviewProjectHeaderMenuItems } from '@components/Header/OverviewMenu'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import FavProjectsContent from '@components/OverviewScreen/FavProjectsContent'
import OverviewContent from '@components/OverviewScreen/OverviewContent'
import TagsProvider from '@components/Tags/TagsProvider'
import NoProjects from '@components/shared/NoProjects'
import { Spinner } from '@ui-kitten/components'
import React, { useEffect, useMemo } from 'react'
import { useAppStore } from '@store/app'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import {
  GET_MY_COLAB_PROJECTS_ALL,
  GetMyColabResponse,
} from '@/apollo/queries/projects.schema'
import { isNotificationToScreen } from '@/services/notification'

import { Screens } from '@config/model/screens'
import { useGlobalSearchParams, useRouter } from 'expo-router'

const Overview = () => {
  const { notificationId, notificationType } = useNotificationContext()
  const params = useGlobalSearchParams()
  const tab = params.tab || OverviewProjectHeaderMenuItems.PROJECTS
  const {
    data: projectsData,
    loading: projectsDataLoading,
    refetch,
  } = useQuery<GetMyColabResponse>(GET_MY_COLAB_PROJECTS_ALL, {
    fetchPolicy: 'no-cache',
  })

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.OVERVIEW, notificationType)
    ) {
      refetch()
    }
  }, [notificationType, notificationId])

  const setIsOverviewImageLoaded = useAppStore(
    (state) => state.setIsOverviewImageLoaded,
  )

  const projects = projectsData?.getMyCollabProjects.items || []

  const hasAnyProjects = useMemo(
    () => projectsData?.getMyCollabProjects.total || 0 > 0,
    [projectsData],
  )

  useEffect(() => {
    if (hasAnyProjects) {
      setIsOverviewImageLoaded(true)
    }
  }, [hasAnyProjects])

  const onRefresh = () => {
    refetch()
  }
  const content = useMemo(() => {
    if (projectsDataLoading) {
      return (
        <View className="flex-1 w-full flex-1 items-center justify-center">
          <Spinner status="warning" size="giant" />
        </View>
      )
    }

    if (hasAnyProjects) {
      if (tab === OverviewProjectHeaderMenuItems.PROJECTS) {
        return <FavProjectsContent projects={projects} />
      }
      if (tab === OverviewProjectHeaderMenuItems.OVERVIEW) {
        return <OverviewContent projects={projects} />
      }
      if (tab === OverviewProjectHeaderMenuItems.NOTIFICATIONS) {
        return <NotificationListScreen />
      }
    }
    return <NoProjects refresh={onRefresh} />
  }, [projectsDataLoading, hasAnyProjects, projects, tab])

  return <TagsProvider>{content}</TagsProvider>
}

export default Overview
