import { useLazyQuery, useQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import EditIcon from '@assets/icons/edit_square.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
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
  projects: ProjectDTO[]
}

const ShoppingListContent = ({ projects }: JournalContentProps) => {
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

  const [refreshing, setRefreshing] = useState(false)

  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100) // Show button after scrolling down 100px
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })
  }

  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const { notificationType, notificationId } = useNotificationContext()

  const { search, setSearch, creationDate, setCreationDate, selectedTags, hasFiles, clearFilter } =
      useFilterContext()

  useEffect(() => {
    if (id) {
      setSelectedProjectId(id)
    }
  }, [id])
  const [executeQuery, { data, loading: shoppingLoading, error }] =
      useLazyQuery<GetShoppingListPerProjectResponse>(GET_SHOPPING_LIST_PER_PROJECT, {
        variables: {
          projectId: selectedProjectId,
          search: search && search.length ? search : '',
          fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
          toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
          tags: selectedTags && selectedTags.length ? selectedTags : undefined,
          skip: 0,
        },
        fetchPolicy: 'network-only',
      })

  const onRefresh = () => {
    console.log('on refreshing')
    setRefreshing(true)
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        search: search && search.length ? search : '',
        fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
        toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
        tags: selectedTags && selectedTags.length ? selectedTags : undefined,
        skip: 0,
      },
    }).then(() => setRefreshing(false))
  }

  useEffect(() => {
    if (error) {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: t('ShoppingList.errorTitle'),
        text2: t('ShoppingList.errorDescTitle'),
        position: 'bottom',
      })
    }
  }, [error])

  useEffect(() => {
    clearFilter()
    setSelectedProjectIdForTags(selectedProjectId)
    onRefresh()
  }, [selectedProjectId])

  useEffect(() => {
    if (
        notificationId &&
        notificationType &&
        isNotificationToScreen(Screens.SHOPPINT_LIST, notificationType)
    ) {
      onRefresh()
    }
  }, [notificationType, notificationId])

  const fetchMoreData = async () => {
    if (
        data?.getShopingListPerProject.items.length &&
        !loadingMore &&
        data?.getShopingListPerProject.items.length < data.getShopingListPerProject.total
    ) {
      setLoadingMore(true)

      await executeQuery({
        variables: {
          projectId: selectedProjectId,
          search: search && search.length ? search : '',
          fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
          toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
          tags: selectedTags && selectedTags.length ? selectedTags : undefined,
          skip: data.getShopingListPerProject.items.length,
        },
      })

      setLoadingMore(false)
    }
  }

  const shoppingListData: AllGetShoppingListPerProject = data?.getShopingListPerProject || {
    total: 0,
    items: [],
  }

  const [isPostUpdateModalShow, setIsPostUpdateModalShow] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const onApplyFilters = () => {
    setShowFiltersModal(false)
    onRefresh()
  }

  const onAddAction = () => {
    setIsPostUpdateModalShow(true)
  }

  const amount = useMemo(() => {
    if (
        (search && search.length) ||
        (creationDate && creationDate.length > 0) ||
        (selectedTags && selectedTags.length) ||
        hasFiles != undefined
    ) {
      return data?.getShopingListPerProject?.total
          ? data?.getShopingListPerProject?.total > 99
              ? 99
              : data?.getShopingListPerProject.total
          : 0
    }
    return undefined
  }, [search, creationDate, selectedTags, hasFiles, data])

  const handleSearchChange = useCallback((value: string) => setSearch(value), [setSearch])

  const debouncedGettingProjects = useDebounce(onApplyFilters, 1000)

  useEffect(() => {
    debouncedGettingProjects()
  }, [search, creationDate, selectedTags])

  const Header = useMemo(
      () => (
          <View className="mt-5 mb-3 w-full flex-col items-start justify-between">
            <View className="flex-co flex w-full ">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Projects.filters.title')}</Text>
              <View className="flex w-full items-start gap-2 flex-row">
                <View className="w-auto lg:w-[200px]">
                  <InputWithLabel
                      placeholder={t('Project.filter.search.placeholder')}
                      iconLeft={<SearchIcon />}
                      value={search}
                      handleValueChange={handleSearchChange}
                      height={38}
                  />
                </View>
                <View className="flex w-full flex-row items-center justify-between lg:hidden">
                  <CustomIconWithAmount amount={amount} open={() => setShowFiltersModal(true)} />
                </View>
                <View className="-mr-2 w-full lg:w-[220px] hidden lg:flex">
                  <DateRangeSelector
                      dateRanges={creationDate}
                      onSelect={(dateRanges) => setCreationDate(dateRanges)}
                  />
                </View>
                <View className="hidden lg:flex">
                  <CustomIconWithAmount
                      amount={amount}
                      open={() => setShowFiltersModal(true)}
                  />
                </View>
                {role !== UserRole.CLIENT && (
                    <Pressable
                        onPress={onAddAction}
                        className="hidden lg:flex h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 xl:w-auto">
                      <Text variant={TextVariantTypes.WHITE_17}>{t('ShoppingList.addShoppingItem')}</Text>
                      <AddProjectIcon />
                    </Pressable>
                )}
              </View>
              <View className="hidden h-[38px]  mt-4 w-full flex-row rounded-tl-10px rounded-tr-10px border-l border-r border-t border-[#DCDCDC] bg-[#EAEAEA] lg:flex">
                <View className="flex   items-center justify-center border-r border-[#DCDCDC] w-[5%]">
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('ShoppingList.item.header.lp')}</Text>
                </View>
                <View className="flex   items-center justify-center border-r  border-[#DCDCDC] w-[30%]">
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('ShoppingList.item.header.product')}</Text>
                </View>
                <View className="flex   items-center justify-center border-r border-[#DCDCDC] w-[15%]">
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('ShoppingList.item.header.description')}</Text>
                </View>
                <View className="flex   items-center justify-center border-r border-[#DCDCDC] w-[20%]">
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('ShoppingList.item.header.owner')}</Text>
                </View>
                <View className="flex   items-center justify-center border-[#DCDCDC] w-[30%]">
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('ShoppingList.item.header.promo')}</Text>
                </View>
              </View>
            </View>
          </View>
      ),
      [search, creationDate, amount]
  )
  return (
      <Animated.View className="flex-1 w-full">
        {shoppingLoading || tagsLoading ? (
            <View className="flex-1 w-full items-center justify-center">
              <Spinner size="large" status="basic" />
            </View>
        ) : (
            <View className="flex-1 w-full">
              <FlatList<ShoppingItemDTO>
                  ref={flatListRef}
                  onScroll={handleScroll}
                  data={shoppingListData.items}
                  keyExtractor={(item) => item.id}
                  onEndReached={fetchMoreData}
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
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                  ListFooterComponent={() => (loadingMore ? (
                    <View className="py-4 items-center">
                      <ActivityIndicator size="large" />
                    </View>
                  ) : null)}
                  renderItem={({ item, index }) => (
                      <ShoppingItem
                          key={item.id}
                          lp={index + 1}
                          {...item}
                          editModeAllowed={role !== UserRole.CLIENT}
                          refetch={onRefresh}
                      />
                  )}
              />
              {showScrollToTop && (
                  <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
                    <ScrollUpIcon />
                  </Pressable>
              )}
              {role !== UserRole.CLIENT && (
                  <Pressable
                      onPress={onAddAction}
                      className="absolute bottom-[24px] left-[64px] h-[40px] w-auto flex-row items-center justify-center gap-1 self-end rounded-[8px] bg-mainAccent px-2 lg:hidden xl:m-0 ">
                    <Text variant={TextVariantTypes.WHITE_17}>{t('ShoppingList.addShoppingItem')}</Text>
                    <AddProjectIcon />
                  </Pressable>
              )}
            </View>
        )}

        <PostShoppingListItemModal
            isOpen={isPostUpdateModalShow}
            setIsOpen={setIsPostUpdateModalShow}
            selectedProjectId={selectedProjectId}
            projects={projects}
            onDone={onRefresh}
        />
        <FiltersModal
            isOpen={showFiltersModal}
            onApply={onApplyFilters}
            searchShow
            creationDateShow
            selectedTagsShow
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

export default ShoppingListContent
