import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ActivityIndicator,
  SectionList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import PostUpdateModal from '@components/OverviewScreen/PostUpdateModal'
import {
  ALL_FEEDS_FOR_ALL_PROJECTS,
  AllFeedsForAllProjectsQueryResponse,
  FAVOURITE_PROJECTS,
  FavouriteProjectsQueryResponse,
} from '@/apollo/queries/overview.schema'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import Feed from '@components/OverviewScreen/Feed'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { useRouter, useFocusEffect } from 'expo-router'
import { useUserStore } from '@store/user'
import { UserRole } from '@config/model/userRole'
import { differenceInDays, startOfDay } from 'date-fns'
import Toast from 'react-native-toast-message'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import i18n from 'i18next'
import AddProjectIcon from '@assets/icons/add_project.svg'


interface OverviewContentProps {
  projects: ProjectDTO[]
}

const OverviewContent = ({ projects }: OverviewContentProps) => {
  const { t } = useTranslation()
  const { role } = useUserStore((state) => state)
  const { endDate } = useSubscriptionCompanyStore((state) => state)
  const isExpired = useMemo(() => new Date(endDate) < new Date(), [endDate])
  const router = useRouter()

  const sectionListRef = useRef<SectionList>(null)

  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const [isPostUpdateModalOpen, setIsPostUpdateModalOpen] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100)
  }

  const scrollToTop = () => {
    sectionListRef.current?.scrollToLocation({
      sectionIndex: 0,
      itemIndex: 0,
      animated: true,
    })
  }

  const { notificationId } = useNotificationContext()
  const {
    data,
    error,
    loading: feedsLoading,
    refetch: refetchFeeds,
    fetchMore,
  } = useQuery<AllFeedsForAllProjectsQueryResponse>(ALL_FEEDS_FOR_ALL_PROJECTS, {
    fetchPolicy: 'no-cache',
    variables: { skip: 0 },
  })

  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: t('Tasks.errorTitle'),
        text2: t('Tasks.errorDescTitle'),
        position: 'bottom',
      })
      console.error('Overview Content', JSON.stringify(error))
    }
  }, [error])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetchFeeds().finally(() => setRefreshing(false))
  }, [])

  const {
    data: favouriteProjectsData,
    refetch: refetchFavouriteProjectsData,
  } = useQuery<FavouriteProjectsQueryResponse>(FAVOURITE_PROJECTS, {
    fetchPolicy: 'no-cache',
  })

  useEffect(() => {
    if (notificationId) {
      refetchFeeds()
      refetchFavouriteProjectsData()
    }
  }, [notificationId])

  const feedsItems = data?.getOverviewFeeds?.items || []

  useFocusEffect(
      useCallback(() => {
        refetchFavouriteProjectsData()
        refetchFeeds()
      }, []),
  )

  const fetchMoreData = async () => {
    if (
        data?.getOverviewFeeds.items.length &&
        !loadingMore &&
        data?.getOverviewFeeds.items.length < data.getOverviewFeeds.total
    ) {
      setLoadingMore(true)
      await fetchMore({
        variables: { skip: data.getOverviewFeeds.items.length },
      })
      setLoadingMore(false)
    }
  }

  const onAddAction = () => {
    if (role === 'OWNER' && isExpired) {
      router.navigate({
        pathname: '/(withoutDrawer)/subscription/expired',
        params: { isCompanyExpired: true },
      })
    } else {
      setIsPostUpdateModalOpen(true)
    }
  }

  // Group feeds into sections by date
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

    const groupedFeeds = feedsItems.reduce<Record<string, typeof feedsItems>>((groups, feed) => {
      const date = formatCreatedDate(new Date(feed.createdAt))
      if (!groups[date]) groups[date] = []
      groups[date].push(feed)
      return groups
    }, {})

    return Object.keys(groupedFeeds).map((key) => ({
      title: key,
      data: groupedFeeds[key],
    }))
  }, [feedsItems, t])

  return (
      <View style={styles.container}>
        {feedsLoading ? (
            <View style={styles.center}>
              <Spinner size="large" status="basic" />
            </View>
        ) : !feedsItems.length ? (
            <View style={styles.centerContent}>
              {isImageLoading && <Spinner size="large" status={'warning'} />}
              <Image
                  source={require('@assets/img/noContent.webp')}
                  style={styles.noContentImage}
                  onLoad={() => setIsImageLoading(false)}
              />
              <Text variant={TextVariantTypes.NEUTRAL_18} style={styles.noContentText}>
                {t('Overview.noFeeds')}
              </Text>
            </View>
        ) : (
            <SectionList
                ref={sectionListRef}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                sections={sectionData}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <Feed
                        key={item.id}
                        {...item}
                        refetchFeeds={refetchFeeds}
                        showCreatedAt={false}
                        showComments={false}
                    />
                )}
                renderSectionHeader={({ section: { title } }) => (
                    <Text variant={TextVariantTypes.BOLD_24} style={styles.sectionHeader}>
                      {title}
                    </Text>
                )}
                onEndReached={fetchMoreData}
                onEndReachedThreshold={0.5}
                ListFooterComponent={loadingMore ? <ActivityIndicator size="large" /> : null}
                refreshControl={
                  <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
                contentContainerStyle={styles.listContent}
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
                  className="absolute bottom-[24px] left-[64px] h-[40px] w-auto flex-row items-center justify-center gap-1 self-end rounded-[8px] bg-mainAccent px-2 lg:hidden xl:m-0 ">
                <Text variant={TextVariantTypes.WHITE_17}>{t('Journal.add')}</Text>
                <AddProjectIcon width={16} height={16}/>
              </Pressable>
          )}

        <PostUpdateModal
            isOpen={isPostUpdateModalOpen}
            setIsOpen={setIsPostUpdateModalOpen}
            projects={projects}
            refetchFeeds={refetchFeeds}
        />
      </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 12,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 300,
  },
  noContentImage: {
    resizeMode: 'contain',
    width: 200,
    height: 200,
  },
  noContentText: {
    textAlign: 'center',
    marginTop: 8,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 150,
  },
  scrollToTopButton: {
    position: 'absolute',
    bottom: 5,
    right: 0,
  },
  addButton: {
    position: 'absolute',
    bottom: 24,
    right: 28,
    left: 28,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
})

export default OverviewContent
