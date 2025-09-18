import { useLazyQuery, useQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import EditIcon from '@assets/icons/edit_square.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import FiltersModal from '@components/Filters/FiltersModal'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import PostShoppingListItemModal from '@components/ShoppingListContent/PostShoppingListItemModal'
import ShoppingItem from '@components/ShoppingListContent/ShoppingItem'
import { useTagsDataContext } from '@components/Tags/TagsProvider'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { set } from 'date-fns'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  View,
  StyleSheet,
  Platform,
} from 'react-native'
import Animated from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import { ProjectDTO } from '@/apollo/queries/projects.schema'
import {
  AllGetShoppingListPerProject,
  GET_SHOPPING_LIST_PER_PROJECT,
  GetShoppingListPerProjectResponse,
  ShoppingItemDTO,
} from '@/apollo/queries/shoppingList.schema'
import { isNotificationToScreen } from '@/services/notification'
import { useDebounce } from '@/services/useDebounce'

interface JournalContentProps {
  shoppingListData: ShoppingItemDTO[]
}

const SharedShoppingListContent = ({ shoppingListData }: JournalContentProps) => {
  const { t } = useTranslation()

  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100) // Show button after scrolling down 100px
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })
  }

  const [isImageLoading, setIsImageLoading] = useState(true)

  const Header = useMemo(
    () => (
      <View className="mt-5 w-full flex-col items-start justify-between">
        <View className="flex-co flex w-full ">
          <View className="mt-4 hidden  h-[38px] w-full flex-row rounded-tl-10px rounded-tr-10px border-l border-r border-t border-[#DCDCDC] bg-[#EAEAEA] lg:flex">
            <View className="flex  w-[50px] items-center justify-center border-r border-[#DCDCDC] xl:w-[5%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('ShoppingList.item.header.lp')}</Text>
            </View>
            <View className="flex  w-[200px] items-center justify-center border-r  border-[#DCDCDC] xl:w-[30%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('ShoppingList.item.header.product')}
              </Text>
            </View>
            <View className="flex  w-[150px] items-center justify-center border-r border-[#DCDCDC] xl:w-[15%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('ShoppingList.item.header.description')}
              </Text>
            </View>
            <View className="flex  w-[150px] items-center justify-center border-r border-[#DCDCDC] xl:w-[20%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('ShoppingList.item.header.owner')}
              </Text>
            </View>
            <View className="flex  w-[250px] items-center justify-center border-[#DCDCDC] xl:w-[30%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('ShoppingList.item.header.promo')}
              </Text>
            </View>
          </View>
        </View>
      </View>
    ),
    []
  )
  return (
    <Animated.View className="flex-1 w-full">
      <View className="flex-1 w-full">
        <FlatList<ShoppingItemDTO>
          ref={flatListRef}
          onScroll={handleScroll}
          data={shoppingListData}
          keyExtractor={(item) => item.id}
          onEndReachedThreshold={0}
          contentContainerStyle={{ paddingBottom: 150 }}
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
                  {t('ShoppingList.empty')}
                </Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => (
            <ShoppingItem
              key={item.id}
              lp={index + 1}
              {...item}
              editModeAllowed={false}
              addComments={false}
              refetch={() => {}}
            />
          )}
        />
        {showScrollToTop && (
          <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
            <ScrollUpIcon />
          </Pressable>
        )}
      </View>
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

export default SharedShoppingListContent
