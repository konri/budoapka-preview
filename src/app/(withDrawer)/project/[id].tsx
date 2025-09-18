import { useQuery } from '@apollo/client'
import NotificationListScreen from '@app/(withDrawer)/notifications/list'
import FileContent from '@components/FileContent/FileContent'
import FileFolderContent from '@components/FileContent/FileFolderContent'
import FiltersProvider from '@components/Filters/FiltersProvider'
import { OverviewProjectHeaderMenuItems } from '@components/Header/OverviewMenu'
import { ProjectHeaderMenuItems } from '@components/Header/ProjectMenu'
import JournalContent from '@components/JournalContent/JournalContent'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import ShoppingListContent from '@components/ShoppingListContent/ShoppingListContent'
import TagsProvider from '@components/Tags/TagsProvider'
import TaskContent from '@components/TaskContent/TaskContent'
import NoProjects from '@components/shared/NoProjects'
import { Screens } from '@config/model/screens'
import { Spinner } from '@ui-kitten/components'
import { useGlobalSearchParams, useLocalSearchParams } from 'expo-router'
import React, { useEffect, useMemo } from 'react'
import { View } from 'react-native'

import { GET_MY_COLAB_PROJECTS_ALL, GetMyColabResponse } from '@/apollo/queries/projects.schema'
import { isNotificationToScreen } from '@/services/notification'
import ReviewContent from "@components/ReviewContent/ReviewContent";
import ProjectMemberContent from "@components/ProjectsContent/ProjectMembersContent";
import ProjectDetailsContent from "@components/ProjectsContent/ProjectDetailsContent";
import ShareProjectListContent from "@components/ShareProjectContent/ShareProjectListContent";
import InvitationToProjectListContent from "@components/InvitationToProjectContent/InvitationToProjectListContent";
import ClientRequestContent from "@components/ClientRequestContent/ClientRequestContent";
import ExpenseContent from "@components/ExpenseContent/ExpenseContent";

const Journal = () => {
  const { id } = useLocalSearchParams()
  const params = useGlobalSearchParams()
  const tab = params.tab || OverviewProjectHeaderMenuItems.OVERVIEW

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
      isNotificationToScreen(Screens.PROJECTS, notificationType)
    ) {
      refetch()
    }
  }, [notificationType, notificationId])

  const projects = projectsData?.getMyCollabProjects.items || []

  const hasAnyProjects = useMemo(
    () => projectsData?.getMyCollabProjects.total || 0 > 0,
    [projectsData]
  )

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
    console.log('content', tab)
    if (hasAnyProjects) {
      if (tab === ProjectHeaderMenuItems.JOURNAL) {
        return <JournalContent projects={projects} />
      }
      if (tab === ProjectHeaderMenuItems.MY_TASKS) {
        return <TaskContent projects={projects} onlyMyTasks />
      }
      if (tab === ProjectHeaderMenuItems.TASKS) {
        return <TaskContent projects={projects} />
      }
      if (tab === ProjectHeaderMenuItems.DOCS) {
        return <FileFolderContent projects={projects} />
      }
      if (tab === ProjectHeaderMenuItems.SHOPPING_LIST) {
        return <ShoppingListContent projects={projects} />
      }
      if (tab === ProjectHeaderMenuItems.NOTIFICATION) {
        return <NotificationListScreen projectId={id as string}/>
      }
      if (tab === ProjectHeaderMenuItems.REVIEWS) {
        return <ReviewContent projects={projects} />
      }
      if (tab === ProjectHeaderMenuItems.MEMBERS) {
        if (id) {
          return <ProjectMemberContent projectId={id as string} />
        }
      }
      if (tab === ProjectHeaderMenuItems.DETAILS) {
        if (id) {
          return <ProjectDetailsContent projectId={id as string} />
        }
      }
      if (tab === ProjectHeaderMenuItems.SHARE_LINKS) {
        if (id) {
          return <ShareProjectListContent projects={projects} />
        }
      }
      if (tab === ProjectHeaderMenuItems.INVITATIONS) {
        if (id) {
          return <InvitationToProjectListContent projects={projects} />
        }
      }
      if (tab === ProjectHeaderMenuItems.CLIENT_REQUESTS) {
        if (id) {
          return <ClientRequestContent projects={projects} />
        }
      }
      if (tab === ProjectHeaderMenuItems.EXPENSES) {
        if (id) {
          return <ExpenseContent projects={projects} />
        }
      }
      return <JournalContent projects={projects} />
    }
    return <NoProjects refresh={onRefresh} />
  }, [projectsDataLoading, hasAnyProjects, projects, tab, id])

  return (
    <FiltersProvider>
      <TagsProvider>
        <View
          className="flex-1 w-full px-2"
          style={{
            justifyContent: !hasAnyProjects ? 'center' : 'flex-start',
            alignItems: !hasAnyProjects ? 'center' : 'flex-start',
          }}>
          {content}
        </View>
      </TagsProvider>
    </FiltersProvider>
  )
}

export default Journal
