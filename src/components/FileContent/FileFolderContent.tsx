import { useLazyQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import AddFolderFileModal from '@components/FileContent/AddFolderFileModal'
import FileContent from '@components/FileContent/FileContent'
import FolderItemList from '@components/FileContent/FolderItemList'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { useTagsDataContext } from '@components/Tags/TagsProvider'
import TaskItemList from '@components/TaskContent/TaskItemList'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { router, useGlobalSearchParams, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native'
import Toast from 'react-native-toast-message'

import {
  FolderFileDto,
  GET_ALL_FOLDER_FILES,
  GetAccessibleFoldersQueryResponse,
  GetAllAccessibleFolders,
} from '@/apollo/queries/docs.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { isNotificationToScreen } from '@/services/notification'
import { useDebounce } from '@/services/useDebounce'

interface FileFolderContentProps {
  projects: ProjectDTO[]
}

const FileFolderContent = ({ projects }: FileFolderContentProps) => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { folderId } = useGlobalSearchParams()
  const initialRender = useRef(true)
  const { userId, role } = useUserStore((state) => state)
  const { endDate } = useSubscriptionCompanyStore((state) => state)
  const isExpired = useMemo(() => {
    return new Date(endDate) < new Date()
  }, [endDate])
  const { setSelectedProjectId: setSelectedProjectIdForTags, loading: tagsLoading } =
    useTagsDataContext()
  const [loadingMore, setLoadingMore] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    id ? id : projects.length ? projects[0].id : ''
  )
  const [showAddFileModal, setShowAddFileModal] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  useEffect(() => {
    if (id) {
      console.log('Setting selected project ID from params:', id)
      setSelectedProjectId(id)
      setSelectedProjectIdForTags(id)
    }
  }, [id])

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100) // Show button after scrolling down 100px
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })
  }
  const { notificationType, notificationId } = useNotificationContext()

  const { search, setSearch, clearFilter } = useFilterContext()

  const [executeQuery, { data, loading: tasksLoading, error }] =
    useLazyQuery<GetAccessibleFoldersQueryResponse>(GET_ALL_FOLDER_FILES, {
      fetchPolicy: 'network-only',
      nextFetchPolicy: 'network-only',
    })

  useEffect(() => {
    clearFilter()
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        search: search && search.length ? search : '',
        skip: 0,
      },
    })
  }, [selectedProjectId])

  const onRefresh = () => {
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    setRefreshing(true)
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        search: search && search.length ? search : '',
        skip: 0,
      },
    }).then(() => setRefreshing(false))
  }

  const fetchMoreData = async () => {
    if (
      data?.getAccessibleFolders.items.length &&
      !loadingMore &&
      data?.getAccessibleFolders.items.length < data.getAccessibleFolders.total
    ) {
      setLoadingMore(true)

      await executeQuery({
        variables: {
          projectId: selectedProjectId,
          search: search && search.length ? search : '',
          skip: data.getAccessibleFolders.items.length,
        },
      })

      setLoadingMore(false)
    }
  }
  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.DOCS, notificationType)
    ) {
      onRefresh()
    }
  }, [notificationType, notificationId])

  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: t('Tasks.errorTitle'),
        text2: t('Tasks.errorDescTitle'),
        position: 'bottom',
      })
      console.error('Task Content', JSON.stringify(error))
    }
  }, [error])

  const filesData: GetAllAccessibleFolders = data?.getAccessibleFolders || {
    total: 0,
    items: [],
  }

  const onApplyFilters = () => {
    onRefresh()
  }

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value)
    },
    [setSearch]
  )

  const debouncedGettingProjects = useDebounce(onApplyFilters, 1000)

  useEffect(() => {
    debouncedGettingProjects()
  }, [search])

  const Header = useMemo(() => {
    return (
      <View className="mt-5 mb-4 lg:mb-0 flex-col items-start justify-between">
        <View className="flex w-full flex-col xl:w-auto">
          <Text variant={TextVariantTypes.BOLD_16}>{t('Projects.filters.title')}</Text>
          <View className="flex w-full flex-col items-start gap-2 xl:w-auto lg:flex-row">
            <View className="w-full lg:w-[200px]">
              <InputWithLabel
                placeholder={t('Project.filter.search.placeholder')}
                iconLeft={<SearchIcon />}
                value={search}
                handleValueChange={handleSearchChange}
                height={38}
              />
            </View>
            {role === UserRole.OWNER && (
              <Pressable
                onPress={() => setShowAddFileModal(true)}
                className="hidden lg:flex h-40px w-auto flex-row items-center justify-center gap-1 rounded-[12px] bg-mainAccent px-2 xl:m-0 xl:w-auto">
                <Text variant={TextVariantTypes.WHITE_17}>{t('FolderFiles.addFolder')}</Text>
                <AddProjectIcon />
              </Pressable>
            )}
          </View>
        </View>

        <View className="hidden h-[38px]  mt-3 w-full flex-row rounded-tl-10px rounded-tr-10px border-l border-r border-t border-[#DCDCDC] bg-[#EAEAEA] lg:flex">
          <View className="flex w-[300px] items-center justify-center border-r border-[#DCDCDC] lg:w-[30%]">
            <Text variant={TextVariantTypes.DEFAULT_12}>{t('FolderFiles.item.name')}</Text>
          </View>
          <View className="flex w-[250px] items-center justify-center border-r border-[#DCDCDC] lg:w-[35%]">
            <Text variant={TextVariantTypes.DEFAULT_12}>{t('FolderFiles.item.access')}</Text>
          </View>
          <View className="flex w-[150px] items-center justify-center border-r border-[#DCDCDC] lg:w-[20%]">
            <Text variant={TextVariantTypes.DEFAULT_12}>{t('FolderFiles.item.created')}</Text>
          </View>
          <View className="flex w-[100px] items-center justify-center border-r border-[#DCDCDC] lg:w-[15%]">
            <Text variant={TextVariantTypes.DEFAULT_12}>{t('FolderFiles.item.action')}</Text>
          </View>
        </View>
      </View>
    )
  }, [search, setSearch, t])

  if (folderId) {
    return <FileContent projects={projects} />
  }

  return (
    <View className="flex-1 w-full">
      {tasksLoading || tagsLoading ? (
        <View className="items-center justify-center">
          <Spinner size="large" status="basic" />
        </View>
      ) : (
        <FlatList<FolderFileDto>
          ref={flatListRef}
          onScroll={handleScroll}
          data={filesData.items}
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
                  {t('FolderFiles.empty')}
                </Text>
              </View>
            </View>
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          keyExtractor={(item) => item.id}
          onEndReached={fetchMoreData}
          ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
          renderItem={({ item, index }) => (
            <FolderItemList folder={item} key={item.id} isDark={index % 2 === 1} />
          )}
        />
      )}
      {showScrollToTop && (
        <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
          <ScrollUpIcon />
        </Pressable>
      )}

      {(role === UserRole.OWNER) && (
        <Pressable
          onPress={() => setShowAddFileModal(true)}
          className="absolute bottom-[24px] left-[64px] h-[40px] w-auto flex-row items-center justify-center gap-1 self-end rounded-[8px] bg-mainAccent px-2 lg:hidden xl:m-0 ">
          <Text variant={TextVariantTypes.WHITE_17}>{t('FolderFiles.addFolder')}</Text>
          <AddProjectIcon />
        </Pressable>
      )}

      <AddFolderFileModal
        isOpen={showAddFileModal}
        setIsOpen={setShowAddFileModal}
        selectedProjectId={selectedProjectId}
        projects={projects}
        onDone={onRefresh}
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

export default FileFolderContent
