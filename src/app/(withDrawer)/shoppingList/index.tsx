import React, { useEffect, useMemo } from 'react'
import { useQuery } from '@apollo/client'
import NoProjects from '@components/shared/NoProjects'
import { Spinner } from '@ui-kitten/components'
import {
  GET_MY_COLAB_PROJECTS_ALL,
  GetMyColabResponse,
} from '@/apollo/queries/projects.schema'
import TagsProvider from '@components/Tags/TagsProvider'
import FiltersProvider from '@components/Filters/FiltersProvider'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { isNotificationToScreen } from '@/services/notification'
import { Screens } from '@config/model/screens'
import { SafeAreaView } from 'react-native-safe-area-context'
import { View } from 'react-native'
import ShoppingListContent from "@components/ShoppingListContent/ShoppingListContent";

const ShoppingList = () => {
  const { notificationType, notificationId } = useNotificationContext()
  const {
    data: projectsData,
    loading: projectsDataLoading,
    refetch,
  } = useQuery<GetMyColabResponse>(GET_MY_COLAB_PROJECTS_ALL, {
    fetchPolicy: 'cache-and-network',
  })

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.SHOPPINT_LIST, notificationType)
    ) {
      refetch()
    }
  }, [notificationType, notificationId])

  const projects = projectsData?.getMyCollabProjects.items || []

  const hasAnyProjects = useMemo(
    () => projectsData?.getMyCollabProjects.total || 0 > 0,
    [projectsData],
  )

  const onRefresh = () => {
    refetch()
  }

  return (
    <FiltersProvider>
      <TagsProvider>
        <SafeAreaView
          edges={['right', 'top', 'left']}
          className="flex-1 w-full"
          style={{
            justifyContent: !hasAnyProjects ? 'center' : 'flex-start',
            alignItems: !hasAnyProjects ? 'center' : 'flex-start',
          }}
        >
          {projectsDataLoading ? (
            <View className="w-full flex-1 justify-center items-center">
              <Spinner status={'warning'} size={'giant'} />
            </View>
          ) : hasAnyProjects ? (
            <ShoppingListContent projects={projects} />
          ) : (
            <NoProjects refresh={onRefresh} />
          )}
        </SafeAreaView>
      </TagsProvider>
    </FiltersProvider>
  )
}

export default ShoppingList
