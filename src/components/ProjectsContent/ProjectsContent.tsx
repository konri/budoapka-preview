import { useLazyQuery, useQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import SearchIcon from '@assets/icons/search.svg'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
import FiltersModal from '@components/Filters/FiltersModal'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import ProjectItem from '@components/ProjectsContent/ProjectItem'
import ProjectItemList from '@components/ProjectsContent/ProjectItemList'
import InputWithLabel from '@components/shared/InputWithLabel'
import NoProjects from '@components/shared/NoProjects'
import ProjectsStatusDropdown from '@components/shared/ProjectsStatusDropdown'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useAppStore } from '@store/app'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  View,
} from 'react-native'
import Toast from 'react-native-toast-message'

import {
  GET_ALL_PROJECTS_WITH_DETAILS,
  GET_CITY_PROJECT,
  GetAllProjectCities,
  GetAllProjectsWithDetailsResponse,
  ProjectDTO,
} from '@/apollo/queries/projects.schema'
import { isMobile } from '@/services/mobile.service'
import { isNotificationToScreen } from '@/services/notification'
import { useDebounce } from '@/services/useDebounce'
const screenWidth = Dimensions.get('window').width

const ProjectsContent = () => {
  const setIsQRModalOpen = useAppStore((state) => state.setIsQRModalOpen)
  const isFirstRender = useRef(true)
  const { t } = useTranslation()
  const router = useRouter()
  const { refresh } = useLocalSearchParams<{ refresh?: number }>()
  const [screenData, setScreenData] = useState(Dimensions.get('window'))

  // Listen for orientation changes
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window)
    })

    return () => subscription?.remove()
  }, [])

  const { notificationType, notificationId } = useNotificationContext()

  const {
    search,
    creationDate,
    projectStatus,
    setProjectStatus,
    setSearch,
    setCreationDate,
    color,
    city,
    clearFilter,
  } = useFilterContext()
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const { role } = useUserStore((state) => state)
  const [projects, setProjects] = useState<ProjectDTO[]>([])
  const [
    loadProject,
    { data: projectsData, loading: projectsDataLoading, error, refetch, fetchMore },
  ] = useLazyQuery<GetAllProjectsWithDetailsResponse>(GET_ALL_PROJECTS_WITH_DETAILS, {
    fetchPolicy: 'network-only',
    nextFetchPolicy: 'standby',
    onCompleted: (data) => {
      setProjects(data?.getMyCollabProjectsWithDetails.items || [])
    },
  })

  useFocusEffect(
      useCallback(() => {
        loadProject({
          variables: {
            search: search && search.length ? search : '',
            myProjects: undefined,
            name: undefined,
            color,
            city,
            state: projectStatus,
            fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
            toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
            skip: 0,
          },
        })
        return () => {
          console.log('Screen is unfocused')
        }
      }, [])
  )

  const {
    data: citiesData,
    error: citiesError,
    loading: citiesLoading,
    refetch: citiesRefetch,
  } = useQuery<GetAllProjectCities>(GET_CITY_PROJECT, {
    fetchPolicy: 'cache-first',
  })

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    setProjects([]) // Clear the current data
    refetch().then((result) => {
      setProjects(result.data?.getMyCollabProjectsWithDetails.items || [])
      setRefreshing(false)
    })
  }, [refetch])

  useEffect(() => {
    if (
        notificationId &&
        notificationType &&
        isNotificationToScreen(Screens.PROJECTS, notificationType)
    ) {
      onRefresh()
      citiesRefetch()
    }
  }, [notificationType, notificationId])

  const amount = useMemo(() => {
    if (
        (search && search.length) ||
        (creationDate && creationDate.length > 0) ||
        city ||
        color ||
        projectStatus
    ) {
      return projectsData?.getMyCollabProjectsWithDetails?.total
          ? projectsData?.getMyCollabProjectsWithDetails?.total > 99
              ? 99
              : projectsData?.getMyCollabProjectsWithDetails?.total
          : 0
    }
    return undefined
  }, [search, creationDate, city, color, projectStatus, projectsData])

  useEffect(() => {
    if (refresh) {
      refetch()
      citiesRefetch()
    }
  }, [refresh])

  useEffect(() => {
    if (error || citiesError) {
      Toast.show({
        type: 'error',
        text1: t('Projects.errorTitle'),
        position: 'bottom',
      })
    }
    console.error(JSON.stringify(error))
  }, [error, citiesError])

  const fetchMoreData = async () => {
    if (
        projectsData?.getMyCollabProjectsWithDetails.items.length &&
        !loadingMore &&
        projectsData?.getMyCollabProjectsWithDetails.items.length <
        projectsData.getMyCollabProjectsWithDetails.total
    ) {
      setLoadingMore(true)

      await fetchMore({
        variables: {
          search: search && search.length ? search : '',
          myProjects: undefined,
          name: undefined,
          color,
          city,
          state: projectStatus,
          fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
          toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
          skip: projectsData.getMyCollabProjectsWithDetails.items.length,
        },
      })

      setLoadingMore(false)
    }
  }

  const hasAnyProjects = useMemo(
      () => projectsData?.getMyCollabProjectsWithDetails.total || 0 > 0,
      [projectsData]
  )

  const onApplyFilters = () => {
    setShowFiltersModal(false)
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    loadProject({
      variables: {
        search: search && search.length ? search : '',
        myProjects: undefined,
        name: undefined,
        color,
        city,
        state: projectStatus,
        fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
        toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
        skip: 0,
      },
    })
  }

  const debouncedGettingProjects = useDebounce(onApplyFilters, 1000)

  useEffect(() => {
    debouncedGettingProjects()
  }, [search, creationDate, projectStatus])

  const addProject = useCallback((): void => {
    if (role === UserRole.OWNER) {
      router.push({ pathname: '/createProject', params: { from: 'projects' } })
    } else if (role !== UserRole.NEW_USER) {
      setIsQRModalOpen(true)
    }
  }, [role])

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


  const listHeader = (
      <View className="w-full">
        <View className="flex w-full flex-col justify-between p-2 flex-row">
          <View className="hidden w-full flex-col gap-2 lg:flex flex-row">
            <View className="flex w-full flex-col">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Projects.filters.title')}</Text>
              <View className="flex w-full flex-col items-start gap-2 lg:flex-row xl:w-auto">
                <View className="w-[300px]">
                  <InputWithLabel
                      placeholder={t('Projects.filters.name')}
                      iconLeft={<SearchIcon />}
                      value={search}
                      handleValueChange={setSearch}
                      height={37}
                  />
                </View>
                <View className="w-[140px]">
                  <ProjectsStatusDropdown
                      state={projectStatus}
                      setSelectedProjectState={setProjectStatus}
                  />
                </View>
                <View className="w-auto">
                  <CustomIconWithAmount
                      amount={amount}
                      open={() => setShowFiltersModal(true)}
                  />
                </View>
                  <Pressable
                      onPress={addProject}
                      className="h-[38px] flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 ">
                    <Text variant={TextVariantTypes.WHITE_17}>{t('Projects.add')}</Text>
                    <AddProjectIcon />
                  </Pressable>
              </View>
            </View>
          </View>

          <View className="flex lg:hidden flex-row gap-2 items-end">
            {role === UserRole.OWNER && (
                <View className="mt-1 flex justify-center">
                  <Pressable
                      onPress={addProject}
                      className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 ">
                    <Text variant={TextVariantTypes.WHITE_17}>{t('Projects.add')}</Text>
                    <AddProjectIcon />
                  </Pressable>
                </View>
            )}
              <CustomIconWithAmount amount={amount} open={() => setShowFiltersModal(true)} />
          </View>
        </View>
      </View>
  )

  return (
      <View className="flex-1 w-full px-2">
        {projectsDataLoading || citiesLoading ? (
            <View className="flex-1 items-center justify-center">
              <Spinner status="warning" size="giant" />
            </View>
        ) : hasAnyProjects ? (
            <FlatList<ProjectDTO>
                data={projects}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                keyExtractor={(item) => `${item.id}`} // Ensure unique keys for items
                key={`columns-${numColumns}`} // Force re-render when numColumns changes
                numColumns={numColumns} // Adjust columns based on viewMode
                onEndReached={fetchMoreData}
                onEndReachedThreshold={0}
                contentContainerStyle={{ paddingBottom: 400 }}
                ListHeaderComponent={listHeader}
                ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
                renderItem={({ item, index }) => {
                  return (
                      <View style={{ width: itemWidth }}>
                        <ProjectItem project={item} key={item.id} />
                      </View>
                  )
                }}
            />
        ) : (
            <View className="flex-1 w-full items-center">
              {listHeader}
              <NoProjects projectPage />
            </View>
        )}

        <FiltersModal
            isOpen={showFiltersModal}
            onApply={onApplyFilters}
            searchShow
            creationDateShow
            selectedMyProjectsShow
            projectStateShow
            cities={citiesData?.getAllCities.map(({ name }) => name)}
        />
      </View>
  )
}

export default ProjectsContent
