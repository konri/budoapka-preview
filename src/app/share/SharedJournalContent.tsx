import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import { formatDateWithFullDay } from '@components/Filters/DateRangeSelector'
import Feed, { FeedType } from '@components/OverviewScreen/Feed'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { differenceInDays, startOfDay } from 'date-fns'
import i18n from 'i18next'
import React, { useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { SectionList, Image, Pressable, View, StyleSheet } from 'react-native'

import { Feed as FeedDTO } from '@/apollo/queries/overview.schema'

interface JournalContentProps {
  feeds: FeedDTO[]
}

const SharedJournalContent = ({ feeds }: JournalContentProps) => {
  const { t } = useTranslation()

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

  const [isImageLoading, setIsImageLoading] = useState(false)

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

  return (
    <View className="flex flex-1 w-full flex-row justify-between px-2 lg:px-0 xl:gap-2 ">
      <View className="w-full flex-1 lg:w-[480px] xl:w-auto  xl:pr-5">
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
              addComments={false}
            />
          )}
          renderSectionHeader={({ section: { title } }) => (
            <Text variant={TextVariantTypes.BOLD_24} className="mb-3">
              {title}
            </Text>
          )}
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
        />
        {showScrollToTop && (
          <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
            <ScrollUpIcon />
          </Pressable>
        )}
      </View>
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

export default SharedJournalContent
