import { useQuery } from "@apollo/client";
import FiltersProvider from "@components/Filters/FiltersProvider";
import { ProjectHeaderMenuItems } from "@components/Header/ProjectMenu";
import { useNotificationContext } from "@components/Notifications/NotificationProvider";
import TagsProvider from "@components/Tags/TagsProvider";
import { Screens } from "@config/model/screens";
import { Spinner } from "@ui-kitten/components";
import { useGlobalSearchParams, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo } from "react";
import { View } from "react-native";

import { GET_MY_SHARED_PROJECT, GetProjectByShareIdResponse } from "@/apollo/queries/projects.schema";
import { isNotificationToScreen } from "@/services/notification";
import SharedJournalContent from "@app/share/SharedJournalContent";
import SharedShoppingListContent from "@app/share/SharedShoppingListContent";
import SharedNoAccess from "@app/share/SharedNoAccess";
import Text from "@components/shared/Text";
import { TextVariantTypes } from "@constants/textVariants";
import { useTranslation } from "react-i18next";
import { ProjectStatusBadge } from "@components/ProjectsContent/ProjectStateModal";

const SharePage = () => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams()
  const params = useGlobalSearchParams()
  const tab = params.tab || ProjectHeaderMenuItems.JOURNAL

  const { notificationType, notificationId } = useNotificationContext()
  const {
    data: projectsData,
    loading: projectsDataLoading,
    error,
    refetch,
  } = useQuery<GetProjectByShareIdResponse>(GET_MY_SHARED_PROJECT, {
    fetchPolicy: 'cache-and-network',
    variables: {
      shareKey: id
    }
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

  const hasAnyProjects = useMemo(
    () => error || projectsData?.getProjectByShareId,
    [projectsData, error]
  )

  const onRefresh = () => {
    refetch()
  }

  const projectDetails = useMemo(() => {
    if (projectsData?.getProjectByShareId) {
      return (
        <View className="w-full flex flex-col items-center justify-center gap-y-2">
          <View className="flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="text-right w-[150px] lg:w-[200px]">
              {t('Share.project.name')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {projectsData?.getProjectByShareId.name || t('Share.project.unknown')}
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="text-right w-[150px] lg:w-[200px]">
              {t('Share.project.address')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {projectsData?.getProjectByShareId.address || t('Share.project.unknown')}
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="text-right w-[150px] lg:w-[200px]">
              {t('Share.project.city')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {projectsData?.getProjectByShareId.city || t('Share.project.unknown')}
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="text-right w-[150px] lg:w-[200px]">
              {t('Share.project.status')}
            </Text>

            <ProjectStatusBadge status={projectsData?.getProjectByShareId.state}  />
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="text-right w-[150px] lg:w-[200px]">
              {t('Share.project.companyName')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {projectsData?.getProjectByShareId?.company?.name || t('Share.project.unknown')}
            </Text>
          </View>
        </View>
      )
    }
    return null

  },[projectsData])

  const content = useMemo(() => {
    if (projectsDataLoading) {
      return (
        <View className="flex-1 w-full flex-1 items-center justify-center">
          <Spinner status="warning" size="giant" />
        </View>
      )
    }
    if (hasAnyProjects) {
      if (tab === ProjectHeaderMenuItems.JOURNAL && projectsData?.getProjectByShareId.feeds && projectsData?.getProjectByShareId.feeds.length > 0) {
        return <SharedJournalContent feeds={projectsData?.getProjectByShareId.feeds.map(val => ({...val, project:{name: projectsData?.getProjectByShareId.name} }))} />
      }
      if (tab === ProjectHeaderMenuItems.SHOPPING_LIST && projectsData?.getProjectByShareId.shoppingItems && projectsData?.getProjectByShareId.shoppingItems.length > 0) {
        return <SharedShoppingListContent shoppingListData={projectsData?.getProjectByShareId.shoppingItems} />
      }

      return <SharedNoAccess  />
    }
    return <SharedNoAccess  />
  }, [projectsData, projectsDataLoading, hasAnyProjects, tab, id])

  return (
    <FiltersProvider>
      <TagsProvider>
        <View
          className="flex-1 w-full px-2"
          style={{
            justifyContent: !hasAnyProjects ? 'center' : 'flex-start',
            alignItems: !hasAnyProjects ? 'center' : 'flex-start',
          }}>
          {projectDetails}
          {content}
        </View>
      </TagsProvider>
    </FiltersProvider>
  )
}

export default SharePage
