import { useQuery } from '@apollo/client'
import ArrowRightIcon from '@assets/icons/arrowRight.svg'
import WarningIcon from '@assets/icons/emergencyIcon.svg'
import Logo from '@assets/img/logo_budoapka_dark.svg'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { useDrawerServiceContext } from '@components/DrawerService/DrawerServiceProvider'
import { HeaderMenu } from '@components/Header/HeaderMenu'
import { MembersHeaderMenuItems, membersMenuItems } from '@components/Header/MembersMenu'
import { overviewMenuItems, OverviewProjectHeaderMenuItems } from '@components/Header/OverviewMenu'
import { ProjectHeaderMenuItems, projectMenuItems } from '@components/Header/ProjectMenu'
import { SettingsHeaderMenuItems, settingsMenuItems } from '@components/Header/SettingsMenu'
import QRModal from '@components/QRModal/QRModal'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useAppStore } from '@store/app'
import { useCompanyStore } from '@store/company'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { router, useGlobalSearchParams, useSegments } from 'expo-router'
import React, { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Dimensions, Pressable, View } from 'react-native'
import '@/translations'

import {
  GET_MY_USER_DETAILS,
  GetMyUserDetailsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { GET_MY_COLAB_PROJECTS_ALL, GetMyColabResponse } from '@/apollo/queries/projects.schema'
import { useCompanyDetails } from '@/services/useCompanyDetails'
import { useTruncateName } from '@/services/useTruncateName'

import {
  SharedProjectHeaderMenuItems,
  sharedProjectMenuItems,
} from '@components/Header/SharedProjectMenu'
import ShareIcon from '@assets/icons/share.svg'

export const isMobile = () => {
  const { width } = Dimensions.get('window')
  return width <= 768
}

export const useGetScreenName = (): Screens | undefined => {
  const segments = useSegments()
  const screenName = (segments[1] as unknown as string)?.toUpperCase() // Convert to uppercase to match enum values
  if (!Object.values(Screens).includes(screenName as Screens)) {
    const screenNamePrevious = (segments[0] as unknown as string)?.toUpperCase() // Convert to uppercase to match enum values
    if (!Object.values(Screens).includes(screenNamePrevious as Screens)) {
      // console.error('Invalid screen name:', screenNamePrevious)
      return undefined
    }
    return screenNamePrevious as Screens
  }

  return screenName as Screens
}

export const Header = () => {
  const { drawerOpen } = useDrawerServiceContext()
  const { getOwnCompanyState } = useCompanyDetails()
  const setUser = useUserStore((state) => state.setUser)
  const screenName = useGetScreenName()
  console.log('screenName', screenName)
  const { data: getMyUserDetailsData, loading: getMyUserDetailsLoading } =
    useQuery<GetMyUserDetailsQueryResponse>(GET_MY_USER_DETAILS, {
      fetchPolicy: 'no-cache',
    })

  const {
    data: projectsData,
    loading: projectsDataLoading,
    refetch,
  } = useQuery<GetMyColabResponse>(GET_MY_COLAB_PROJECTS_ALL, {
    fetchPolicy: 'cache-and-network',
    nextFetchPolicy: 'cache-first',
  })

  const projects = projectsData?.getMyCollabProjects.items || []

  const hasAnyProjects = useMemo(
    () => projectsData?.getMyCollabProjects.total || 0 > 0,
    [projectsData]
  )

  useEffect(() => {
    if (!getMyUserDetailsLoading) {
      if (getMyUserDetailsData?.getMyUserDetails) {
        setUser(getMyUserDetailsData.getMyUserDetails)
        console.log(
          'setUser(getMyUserDetailsData.getMyUserDetails)',
          getMyUserDetailsData.getMyUserDetails
        )
        setTimeout(() => {
          getOwnCompanyState()
          console.log('pkb734 getOwnCompanyState')
        }, 1000)
      }
    }
  }, [getMyUserDetailsData, getMyUserDetailsLoading])

  const { picture, name, role } = useUserStore((state) => state)
  const { name: companyName } = useCompanyStore((state) => state)
  const { t } = useTranslation()
  const setIsQRModalOpen = useAppStore((state) => state.setIsQRModalOpen)
  const subscription = useSubscriptionCompanyStore((state) => state)
  const openQRScreen = () => {
    setIsQRModalOpen(true)
  }
  const params = useGlobalSearchParams()
  const tab = params.tab as string
  const selectedProjectId = params.id as string
  const segments = useSegments()

  const handleTabChange = (slug: string) => {
    const dynamicRouteName = `/${segments.join('/')}` // Build the route dynamically from URL segments
    const newParams = { ...params, tab: slug }
    router.push({ pathname: dynamicRouteName, params: newParams })
  }

  const setSelectedProjectId = (id: string) => {
    const dynamicRouteName = `/${segments.join('/')}` // Build the route dynamically from URL segments
    const newParams = { ...params, id }
    router.navigate({ pathname: dynamicRouteName, params: newParams })
  }

  const shareProject = () => {
    const dynamicRouteName = `/${segments.join('/')}` // Build the route dynamically from URL segments
    const newParams = { ...params, tab: ProjectHeaderMenuItems.SHARE_LINKS }
    router.push({ pathname: dynamicRouteName, params: newParams })
  }

  const truncatedName = useTruncateName(name || '', 20)
  const truncatedCompanyName = useTruncateName(companyName || '', 20)
  console.log('drawerOpen', drawerOpen, screenName, segments)
  if (segments?.[1] === 'createProject' || drawerOpen) {
    return <></>
  }
  return (
    <View
      className={`mb-3 flex w-full flex-row border-b border-mainAccent px-2 lg:px-2 ${!screenName ? 'h-[40px] lg:min-h-[80px]' : 'h-[60px] lg:h-auto lg:min-h-[120px]'}`}>
      {!screenName && (
        <View className="mx-4">
          <Logo className="w-[140px]" width={140} height={20} />
        </View>
      )}
      <View
        className={`ml-0 h-full flex-1 justify-center`}>
        {screenName === Screens.PROJECTS && (
          <Text variant={TextVariantTypes.BOLD_24}>{t('Header.screens.projects.title')}</Text>
        )}
        {screenName === Screens.PROJECT && (
          <View className="flex h-full flex-col justify-end">
            <View className="flex hidden flex-row items-center gap-1 lg:mt-2 lg:flex">
              <Text variant={TextVariantTypes.BOLD_24}>{t('Header.screens.project.title')}</Text>
              {hasAnyProjects && (
                <>
                  <ArrowRightIcon width={18} height={18} className="ml-2 mt-1" fill="#EB590D" />
                  <ProjectsDropdown
                    mobile
                    projects={projects}
                    selectedProjectId={selectedProjectId}
                    setSelectedProjectId={setSelectedProjectId}
                  />
                  {role === UserRole.OWNER && (
                    <Pressable
                      onPress={shareProject}
                      className="ml-2 h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 ">
                      <Text variant={TextVariantTypes.WHITE_17}>{t('Share.addShort')}</Text>
                      <ShareIcon width={16} height={16} fill="#fff" />
                    </Pressable>
                  )}
                </>
              )}
            </View>
            <View className="mt-1 flex flex-row items-center justify-center gap-4 lg:hidden">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Header.screens.project.title')}</Text>
              <ProjectsDropdown
                mobile
                projects={projects}
                selectedProjectId={selectedProjectId}
                setSelectedProjectId={setSelectedProjectId}
              />
              {role === UserRole.OWNER && (
                <Pressable
                  onPress={shareProject}
                  className="h-[25px] w-auto flex-row items-center justify-center rounded-[8px] bg-mainAccent px-2  xl:m-0 ">
                  <Text variant={TextVariantTypes.BOLD_10} className="text-white">
                    {t('Share.addShort')}
                  </Text>
                  <ShareIcon width={16} height={16} fill="#fff" />
                </Pressable>
              )}
            </View>
            {hasAnyProjects && (
              <HeaderMenu
                items={projectMenuItems}
                selectedTab={tab || ProjectHeaderMenuItems.JOURNAL}
                onSelectedTabChange={handleTabChange}
                projectId={selectedProjectId}
              />
            )}
          </View>
        )}
        {screenName === Screens.OVERVIEW && (
          <View className="flex h-full flex-col justify-end">
            <View className="flex flex-row items-center gap-1 lg:mb-4 lg:mt-5">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Header.screens.overview.title')}</Text>
            </View>
            <HeaderMenu
              items={overviewMenuItems}
              selectedTab={tab || OverviewProjectHeaderMenuItems.PROJECTS}
              onSelectedTabChange={handleTabChange}
            />
          </View>
        )}
        {screenName === Screens.SHARE && (
          <View className="flex h-full flex-col justify-end">
            <View className="flex flex-row items-center gap-1 lg:mb-4 lg:mt-5">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Header.screens.share.title')}</Text>
            </View>
            <HeaderMenu
              items={sharedProjectMenuItems}
              selectedTab={tab || SharedProjectHeaderMenuItems.JOURNAL}
              onSelectedTabChange={handleTabChange}
            />
          </View>
        )}
        {screenName === Screens.MEMBERS && (
          <View className="flex h-full flex-col justify-end">
            <View className="flex flex-row items-center gap-1 lg:mb-4 lg:mt-5">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Members.title')}</Text>
            </View>
            <HeaderMenu
              items={membersMenuItems}
              selectedTab={tab || MembersHeaderMenuItems.ADD}
              onSelectedTabChange={handleTabChange}
            />
          </View>
        )}
        {screenName === Screens.SETTINGS && (
          <View className="flex h-full flex-col justify-end">
            <View className="flex flex-row items-center gap-1 lg:mb-4 lg:mt-5">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Settings.title')}</Text>
            </View>
            <HeaderMenu
              items={settingsMenuItems}
              selectedTab={tab || SettingsHeaderMenuItems.EDIT_PROFILE}
              onSelectedTabChange={handleTabChange}
            />
          </View>
        )}
      </View>
      <View className="absolute right-[20px] top-0 hidden flex-row gap-x-4 lg:flex">
        <View className="flex flex-col ">
          <Text variant={TextVariantTypes.BOLD_16}>{truncatedName}</Text>
          {role === UserRole.OWNER && (
            <View className="flex-row items-center rounded-10px bg-mainAccent p-2">
              <Text variant={TextVariantTypes.DEFAULT_14} className="text-white">
                {t('Header.account.company')}
              </Text>

              <Text variant={TextVariantTypes.DEFAULT_14} className="ml-1 text-white">
                {truncatedCompanyName}
              </Text>
            </View>
          )}
          {role === UserRole.COOPERATOR && (
            <View className="w-fit flex-row items-center rounded-10px bg-mainAccent p-2">
              <Text variant={TextVariantTypes.DEFAULT_14} className="text-white">
                {t('Header.account.cooperator')}
              </Text>
            </View>
          )}
          {role === UserRole.CLIENT && (
            <View className="w-fit flex-row items-center rounded-10px bg-mainAccent p-2">
              <Text variant={TextVariantTypes.DEFAULT_14} className="text-white">
                {t('Header.account.personal')}
              </Text>

              <Text variant={TextVariantTypes.DEFAULT_14} className="ml-1 text-white">
                {truncatedCompanyName}
              </Text>
            </View>
          )}
          {role === UserRole.OWNER && subscription?.expired && (
            <Pressable
              className="mt-2 flex-row items-center"
              onPress={() => {
                router.navigate('/(withoutDrawer)/settings/subscription')
              }}>
              <WarningIcon width={18} height={18} className="mr-2" />
              <Text variant={TextVariantTypes.ERROR_14}>{t('Settings.notActiveSubscription')}</Text>
            </Pressable>
          )}
        </View>
        {picture && (
          <View className="flex flex-col items-center justify-center">
            <MemberAvatar picture={picture} onClick={openQRScreen} />
            <Text variant={TextVariantTypes.NEUTRAL_10} className="mt-1">
              {t('Members.accountID')}
            </Text>
          </View>
        )}
      </View>
      <QRModal />
    </View>
  )
}
