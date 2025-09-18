import { useLazyQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import GridIcon from '@assets/icons/grid.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
import DateRangeSelector, { formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import FiltersModal from '@components/Filters/FiltersModal'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import SharedImagesModal from '@components/Filters/SharedImagesModal'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import Feed, { FeedType } from '@components/OverviewScreen/Feed'
import PostUpdateModal from '@components/OverviewScreen/PostUpdateModal'
import PostUpdateSection from '@components/OverviewScreen/PostUpdateSection'
import { SharedImagesSection } from '@components/OverviewScreen/SharedImagesSection'
import { useTagsDataContext } from '@components/Tags/TagsProvider'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { differenceInDays, startOfDay } from 'date-fns'
import { router, useLocalSearchParams } from 'expo-router'
import i18n from 'i18next'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  Dimensions,
  SectionList,
  Image,
  Pressable,
  RefreshControl,
  View,
  StyleSheet,
  Platform,
} from 'react-native'
import Toast from 'react-native-toast-message'

import {
  AllFeedsByProjects,
  GET_ALL_FEEDS_BY_PROJECT,
  GetAllFeedsByProjectResponse,
} from '@/apollo/queries/journal.schema'
import { Feed as FeedDTO } from '@/apollo/queries/overview.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { isNotificationToScreen } from '@/services/notification'
import { useDebounce } from '@/services/useDebounce'

interface JournalContentProps {
  projects: ProjectDTO[]
}

const JournalContent = ({ projects }: JournalContentProps) => {
  const { t } = useTranslation()
  const { role } = useUserStore((state) => state)
  const { endDate } = useSubscriptionCompanyStore((state) => state)
  const isExpired = useMemo(() => {
    if (!endDate) {
      return true
    }
    return new Date(endDate) < new Date()
  }, [endDate])
  const { id } = useLocalSearchParams<{ id?: string }>()

  const { setSelectedProjectId: setSelectedProjectIdForTags, loading: tagsLoading } =
      useTagsDataContext()
  const [loadingMore, setLoadingMore] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
      id ? id : projects.length ? projects[0].id : ''
  )
  const initialRender = useRef(true)
  const [feeds, setFeeds] = useState<FeedDTO[]>([])
  const [refreshing, setRefreshing] = useState(false)

  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<SectionList>(null)

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100) // Show button after scrolling down 100px
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToLocation({
      sectionIndex: 0, // First section
      itemIndex: 0, // First item
      animated: true, // Smooth scrolling
    })
  }

  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [shareImagesModal, setShareImagesModal] = useState(false)
  const { notificationType, notificationId } = useNotificationContext()

  const { search, creationDate, selectedTags, hasFiles, setSearch, setCreationDate, clearFilter } =
      useFilterContext()

  useEffect(() => {
    if (id && id !== selectedProjectId) {
      setSelectedProjectId(id)
    }
  }, [id])

  const [executeQuery, { data, loading: journalLoading, error, refetch }] =
      useLazyQuery<GetAllFeedsByProjectResponse>(GET_ALL_FEEDS_BY_PROJECT, {
        fetchPolicy: 'network-only', // Always fetch fresh data from the backend
        nextFetchPolicy: 'network-only', // Ensure subsequent queries also fetch fresh data
        onCompleted: (data) => {
          setFeeds(data?.allFeedsForProject?.items || [])
        },
      })

  useEffect(() => {
    setFeeds(data?.allFeedsForProject?.items || [])
  }, [data])

  useEffect(() => {
    if (selectedProjectId) {
      clearFilter()
      setSelectedProjectIdForTags(selectedProjectId)
      executeQuery({
        variables: {
          projectId: selectedProjectId,
          search: search && search.length ? search : '',
          fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
          toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
          tags: selectedTags && selectedTags.length ? selectedTags : undefined,
          hasFiles,
          skip: 0,
        },
      })
    }
  }, [selectedProjectId, executeQuery])

  const onRefresh = useCallback(() => {
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    console.log('onRefresh')
    setRefreshing(true)
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        search: search && search.length ? search : '',
        fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
        toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
        tags: selectedTags && selectedTags.length ? selectedTags : undefined,
        hasFiles,
        skip: 0,
      },
    }).then((x) => {
      console.log('s', x)
      setFeeds(x?.data?.allFeedsForProject.items || [])
      setRefreshing(false)
    })
  }, [selectedProjectId, search, creationDate, selectedTags, hasFiles])

  const fetchMoreData = async () => {
    console.log('fetchMoreData')
    if (
        data?.allFeedsForProject.items.length &&
        !loadingMore &&
        data?.allFeedsForProject.items.length < data.allFeedsForProject.total
    ) {
      setLoadingMore(true)

      await executeQuery({
        variables: {
          projectId: selectedProjectId,
          search: search && search.length ? search : '',
          fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
          toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
          tags: selectedTags && selectedTags.length ? selectedTags : undefined,
          hasFiles,
          skip: data.allFeedsForProject.items.length,
        },
      })

      setLoadingMore(false)
    }
  }

  useEffect(() => {
    if (error) {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: t('Journal.errorTitle'),
        text2: t('Journal.errorDescTitle'),
        position: 'bottom',
      })
    }
  }, [error])

  useEffect(() => {
    if (
        notificationId &&
        notificationType &&
        isNotificationToScreen(Screens.JOURNAL, notificationType)
    ) {
      onRefresh()
    }
  }, [notificationType, notificationId])

  const [isPostUpdateModalShow, setIsPostUpdateModalShow] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const onApplyFilters = () => {
    setShowFiltersModal(false)
    onRefresh()
  }
  const debouncedGettingProjects = useDebounce(onApplyFilters, 1000)

  useEffect(() => {
    debouncedGettingProjects()
  }, [search, creationDate, selectedTags, hasFiles])

  const onAddAction = () => {
    if (role === 'OWNER') {
      if (!isExpired) {
        setIsPostUpdateModalShow(true)
      } else {
        router.navigate({
          pathname: '/(withoutDrawer)/subscription/expired',
          params: { isCompanyExpired: true },
        })
      }
    } else {
      setIsPostUpdateModalShow(true)
    }
  }

  const amount = useMemo(() => {
    if (
        (search && search.length) ||
        (creationDate && creationDate.length > 0) ||
        (selectedTags && selectedTags.length) ||
        hasFiles != undefined
    ) {
      return data?.allFeedsForProject?.total
          ? data?.allFeedsForProject?.total > 99
              ? 99
              : data?.allFeedsForProject.total
          : 0
    }
    return undefined
  }, [search, creationDate, data])

  const handleSearchChange = useCallback(
      (value: string) => {
        setSearch(value)
      },
      [setSearch]
  )

  const sectionData = useMemo(() => {
    const formatCreatedDate = (createdAt: Date) => {
      const currentDate = startOfDay(new Date())
      const createdDate = startOfDay(new Date(createdAt))

      const dayDifference = differenceInDays(currentDate, createdDate)

      if (dayDifference === 0) {
        return `${t('Journal.today')}, ${formatDateWithFullDay(createdDate, i18n.language)}`
      } else if (dayDifference === 1) {
        return `${t('Journal.yesterday')}, ${formatDateWithFullDay(createdDate, i18n.language)}`
      } else {
        return formatDateWithFullDay(createdDate, i18n.language)
      }
    }
    const groupedFeeds = feeds.reduce((groups, feed) => {
      const date = formatCreatedDate(new Date(feed.createdAt))

      if (!groups[date]) {
        groups[date] = []
      }

      groups[date].push(feed)

      return groups
    }, {})

    return Object.keys(groupedFeeds).map((key) => ({
      title: key,
      data: groupedFeeds[key],
    }))
  }, [feeds, t])

  console.log('sectionData', sectionData)

  const Header = useMemo(() => {
    return (
        <View className="flex-row items-start justify-between">
          <View className="hidden w-full flex-col lg:flex xl:w-auto">
            <Text variant={TextVariantTypes.BOLD_16}>{t('Projects.filters.title')}</Text>
            <View className="flex w-full items-start gap-2 flex-row">
              <View className="w-[200px]">
                <InputWithLabel
                    placeholder={t('Project.filter.search.placeholder')}
                    iconLeft={<SearchIcon />}
                    value={search}
                    handleValueChange={handleSearchChange}
                    height={38}
                />
              </View>
              <View className="-mr-2 w-[220px]">
                <DateRangeSelector
                    dateRanges={creationDate}
                    onSelect={(dateRanges) => setCreationDate(dateRanges)}
                />
              </View>
              <View className="w-auto">
                <CustomIconWithAmount
                    amount={amount}
                    open={() => setShowFiltersModal(true)}
                    label={t('Projects.filters.filterMore')}
                />
              </View>
            </View>
          </View>
          <View className="flex w-full flex-row items-end justify-end gap-2 lg:hidden">
            <View className="flex flex-row gap-2">
              <CustomIconWithAmount icon={GridIcon} label={t('Journal.images')} open={() => setShareImagesModal(true)} />
              <CustomIconWithAmount amount={amount} open={() => setShowFiltersModal(true)} />
            </View>
          </View>
        </View>
    )
  }, [search, creationDate, amount, t])

  return (
      <View className="flex flex-1 w-full flex-row justify-between px-2 lg:px-0 gap-2 ">
        <View className="w-full flex-1 lg:w-[480px] xl:w-auto  xl:pr-5">
          {journalLoading || tagsLoading ? (
              <View className="flex-1 w-full items-center justify-center">
                <Spinner size="large" status="basic" />
              </View>
          ) : (
              <SectionList
                  ref={flatListRef}
                  onScroll={handleScroll}
                  sections={sectionData}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                      <Feed
                          type={FeedType.OVERVIEW_UPDATED}
                          key={item.id}
                          {...item}
                          showProjectDetails={false}
                          showCreatedAt={false}
                          showComments={false}
                          refetchFeeds={onRefresh}
                      />
                  )}
                  renderSectionHeader={({ section: { title } }) => (
                      <Text variant={TextVariantTypes.BOLD_24} className="mb-3">
                        {title}
                      </Text>
                  )}
                  onEndReached={fetchMoreData}
                  ListHeaderComponent={Header}
                  contentContainerStyle={{ paddingBottom: 150 }}
                  ListEmptyComponent={
                    <View>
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
                          {t('Journal.empty')}
                        </Text>
                      </View>
                    </View>
                  }
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                  ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
              />
          )}

          {showScrollToTop && (
              <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
                <ScrollUpIcon />
              </Pressable>
          )}

          {(role === UserRole.OWNER || role === UserRole.COOPERATOR) && (
              <Pressable
                  onPress={onAddAction}
                  className="absolute bottom-[24px] left-[64px] h-[40px] w-auto flex-row items-center justify-center gap-1 self-end rounded-[8px] bg-mainAccent px-2">
                <Text variant={TextVariantTypes.WHITE_17}>{t('Journal.add')}</Text>
                <AddProjectIcon />
              </Pressable>
          )}

          
        </View>
        <View className="hidden w-full lg:flex lg:w-[300px] xl:w-[380px]">
          <SharedImagesSection projectId={selectedProjectId} />
        </View>

        <PostUpdateModal
            isOpen={isPostUpdateModalShow}
            setIsOpen={setIsPostUpdateModalShow}
            selectedProjectId={selectedProjectId}
            projects={projects}
            refetchFeeds={onRefresh}
        />
        <SharedImagesModal
            isOpen={shareImagesModal}
            setIsOpen={setShareImagesModal}
            projectId={selectedProjectId}
        />
        <FiltersModal
            isOpen={showFiltersModal}
            onApply={onApplyFilters}
            searchShow
            creationDateShow
            selectedTagsShow
        />
      </View>
  )
}

const styles = StyleSheet.create({
  scrollToTopButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
})

export default JournalContent
