import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {
  FlatList,
  Image,
  Platform,
  Pressable, RefreshControl,
  StyleSheet,
  View,
} from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Animated from 'react-native-reanimated'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Toast from 'react-native-toast-message'
import { router, useLocalSearchParams } from 'expo-router'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { isNotificationToScreen } from '@/services/notification'
import { Screens } from '@config/model/screens'
import { useUserStore } from '@store/user'
import { useSubscriptionCompanyStore } from '@store/subscription'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import {
  GET_MY_REVIEW_PER_PROJECT, GET_REVIEWS_PER_PROJECT,
  GetMyReviewPerProjectResponse, GetReviewsPerProjectResponse,
  ReviewDTO,
} from '@/apollo/queries/reviews.schema'
import ReviewItem from '@components/ReviewContent/ReviewItem'
import PostReviewModal from '@components/ReviewContent/PostReviewModal'

interface FileContentProps {
  projects: ProjectDTO[]
}

const ReviewContentForOwner = ({ projects }: FileContentProps) => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { role } = useUserStore((state) => state)
  const { endDate } = useSubscriptionCompanyStore((state) => state)
  const isExpired = useMemo(() => {
    return new Date(endDate) < new Date()
  }, [endDate])

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    id ? id : projects.length ? projects[0].id : '',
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
  } = useQuery<GetReviewsPerProjectResponse>(GET_REVIEWS_PER_PROJECT, {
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

  const reviewData: ReviewDTO[] = data?.getReviewsPerProject || []

  const [isImageLoading, setIsImageLoading] = useState(true)

  return (
    <Animated.View className="w-full h-full">
      {reviewLoading ? (
        <View className="justify-center items-center">
          <Spinner size="large" status="basic" />
        </View>
      ) : (
        <View className="mb-12">
          <FlatList<ReviewDTO>
            ref={flatListRef}
            ListEmptyComponent={
              <View>
                <View className="items-center justify-center h-[300px]">
                  {isImageLoading && (
                    <Spinner size="large" status={'warning'} />
                  )}
                  <Image
                    source={require('@assets/img/noContent.webp')}
                    style={{
                      resizeMode: 'contain',
                      maxWidth: 200,
                      maxHeight: 200,
                    }}
                    onLoad={() => setIsImageLoading(false)}
                  />
                  <Text
                    className="w-full text-center"
                    variant={TextVariantTypes.NEUTRAL_18}
                  >
                    {t('Review.empty')}
                  </Text>
                </View>
              </View>
            }
            onScroll={handleScroll}
            data={reviewData.length > 0 ? [...reviewData, {}] : []}
            keyExtractor={(item) => item.id}
            onEndReachedThreshold={0}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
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
                    editModeAllowed={false}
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

export default ReviewContentForOwner
