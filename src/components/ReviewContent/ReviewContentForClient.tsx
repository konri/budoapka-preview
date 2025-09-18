import { useQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import ReviewItem from '@components/ReviewContent/ReviewItem'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {
  FlatList,
  Image,
  Platform,
  Pressable, RefreshControl,
  StyleSheet,
  View,
} from 'react-native'
import { TextVariantTypes } from '@constants/textVariants'
import Animated from 'react-native-reanimated'
import { useTranslation } from 'react-i18next'
import { Spinner } from '@ui-kitten/components'
import Toast from 'react-native-toast-message'

import { ProjectDTO } from '@/apollo/queries/projects.schema'

import { router, useLocalSearchParams } from 'expo-router'

import {
  GET_MY_REVIEW_PER_PROJECT,
  GetMyReviewPerProjectResponse,
  ReviewDTO,
} from '@/apollo/queries/reviews.schema'
import { isNotificationToScreen } from '@/services/notification'

import { Screens } from '@config/model/screens'
import { useUserStore } from '@store/user'
import { useSubscriptionCompanyStore } from '@store/subscription'
import PostReviewModal from '@components/ReviewContent/PostReviewModal'
import InputWithLabel from '@components/shared/InputWithLabel'
import TaskStatusDropdown from '@components/shared/TaskStatusDropdown'
import { UserRole } from '@config/model/userRole'

interface FileContentProps {
  projects: ProjectDTO[]
}

const ReviewContentForClient = ({ projects }: FileContentProps) => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { role } = useUserStore((state) => state)
  const { endDate } = useSubscriptionCompanyStore((state) => state)
  const isExpired = useMemo(() => {
    return new Date(endDate) < new Date()
  }, [endDate])

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    id ? id : projects.length ? projects[0].id : ''
  )
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100) // Show button after scrolling down 100px
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })
  }
  const { notificationType, notificationId } = useNotificationContext()

  useEffect(() => {
    if (id) {
      setSelectedProjectId(id)
    }
  }, [id])

  const {
    data,
    loading: reviewLoading,
    error,
    refetch: refetchReviews,
  } = useQuery<GetMyReviewPerProjectResponse>(GET_MY_REVIEW_PER_PROJECT, {
    fetchPolicy: 'cache-first',
    nextFetchPolicy: 'standby',
    variables: {
      id: selectedProjectId,
    },
  })

  const [refreshing, setRefreshing] = useState(false)
  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetchReviews().then(() => {
      setRefreshing(false)
    })
  }, [refetchReviews])

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.REVIEWS, notificationType)
    ) {
      refetchReviews()
    }
  }, [notificationType, notificationId])

  useEffect(() => {
    if (error) {
      console.log('Error fetching reviews:', JSON.stringify(error))
      Toast.show({
        type: 'error',
        text1: t('Review.errorTitle'),
        text2: t('Review.errorDescTitle'),
        position: 'bottom',
      })
    }
  }, [error])

  useEffect(() => {
    refetchReviews()
  }, [selectedProjectId, refetchReviews])

  const reviewData: ReviewDTO[] = data?.getMyReviewPerProject || []

  const [isPostFileModalOpen, setIsPostFileModalOpen] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const onAddAction = () => {
    if (role === 'OWNER') {
      if (!isExpired) {
        setIsPostFileModalOpen(true)
      } else {
        router.navigate({
          pathname: '/(withoutDrawer)/subscription/expired',
          params: { isCompanyExpired: true },
        })
      }
    } else {
      setIsPostFileModalOpen(true)
    }
  }

  const Header = useMemo(() => {
    return (
      <View className="mb-4 mt-5 flex-col items-start justify-between lg:mb-0">
        <View className="flex flex-row items-end lg:mb-4">
          <View className="hidden justify-center lg:ml-3 lg:flex">
            <Pressable
              onPress={onAddAction}
              className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 ">
              <Text variant={TextVariantTypes.WHITE_17}>{t('Review.post.title')}</Text>
              <AddProjectIcon />
            </Pressable>
          </View>
        </View>
      </View>
    )
  }, [])
  return (
    <Animated.View className="flex-1 w-full">
      {reviewLoading ? (
        <View className="items-center justify-center">
          <Spinner size="large" status="basic" />
        </View>
      ) : (
        <View className="mb-12">
          <FlatList<ReviewDTO>
            ref={flatListRef}
            ListHeaderComponent={Header}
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
                    {t('Review.myEmpty')}
                  </Text>
                </View>
              </View>
            }
            onScroll={handleScroll}
            data={reviewData.length > 0 ? [...reviewData, {}] : []}
            keyExtractor={(item) => item.id}
            onEndReachedThreshold={0}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            renderItem={({ item }) => {
              if (item.id) {
                return (
                  <ReviewItem
                    key={item.id}
                    id={item.id}
                    project={item.project}
                    creator={item.user}
                    rating={item.rating}
                    comment={item.comment}
                    incognito={item.incognito}
                    uploadedFiles={item.uploadedFiles}
                    comments={item.comments}
                    createdAt={item.createdAt}
                    isCompanyExpired={false}
                    isExpired={false}
                    editModeAllowed
                    refetch={refetchReviews}
                  />
                )
              }
              return <View style={{ height: 400 }} />
            }}
          />
          {showScrollToTop && (
            <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
              <ScrollUpIcon />
            </Pressable>
          )}
        </View>
      )}

      <Pressable
        className="absolute self-end right-7 w-[65vw] rounded-32px justify-center items-center h-[64px] bg-mainAccent"
        style={{ bottom: Platform.OS === 'ios' ? 25 : 10 }}
        onPress={onAddAction}
      >
        <Text variant={TextVariantTypes.WHITE_17}>
          {t('Review.post.title')}
        </Text>
      </Pressable>

      <PostReviewModal
        isOpen={isPostFileModalOpen}
        setIsOpen={setIsPostFileModalOpen}
        selectedProjectId={selectedProjectId}
        projects={projects}
        onDone={refetchReviews}
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  scrollToTopButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
})

export default ReviewContentForClient
