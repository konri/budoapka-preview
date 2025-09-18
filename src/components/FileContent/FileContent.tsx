import { useQuery, useLazyQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import EditIcon from '@assets/icons/edit_square.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import PostFileModal from '@components/FileContent/PostFileModal'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
import FiltersModal from '@components/Filters/FiltersModal'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import { ProjectHeaderMenuItems } from '@components/Header/ProjectMenu'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import Feed, { FeedType } from '@components/OverviewScreen/Feed'
import { useTagsDataContext } from '@components/Tags/TagsProvider'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import {
  router,
  useGlobalSearchParams,
  useLocalSearchParams,
} from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import Toast from 'react-native-toast-message'

import {
  FileDto,
  GET_ALL_FILES,
  GET_FOLDER_FILE_BY_ID,
  GetAllFiles,
  GetAllFilesQueryResponse,
  GetFolderByIdQueryResponse,
} from '@/apollo/queries/docs.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { isNotificationToScreen } from '@/services/notification'
import { useDebounce } from '@/services/useDebounce'
import AddFolderFileModal from '@components/FileContent/AddFolderFileModal'
import LeftArrowIcon from '@assets/icons/leftArrowIcon.svg'

interface FileContentProps {
  projects: ProjectDTO[]
}

const FileContent = ({ projects }: FileContentProps) => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { folderId } = useGlobalSearchParams()
  const { role } = useUserStore((state) => state)
  const { endDate } = useSubscriptionCompanyStore((state) => state)
  const isExpired = useMemo(() => new Date(endDate) < new Date(), [endDate])
  const {
    setSelectedProjectId: setSelectedProjectIdForTags,
    loading: tagsLoading,
  } = useTagsDataContext()
  const [loadingMore, setLoadingMore] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    id || (projects.length ? projects[0].id : ''),
  )
  const [showEditFolder, setShowEditFolder] = useState(false)
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)
  const initialRender = useRef(true)
  const { notificationType, notificationId } = useNotificationContext()

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100)
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })
  }

  const closeFile = () => {
    router.navigate({
      pathname: `/project/${selectedProjectId}`,
      params: { tab: ProjectHeaderMenuItems.DOCS },
    })
  }

  const {
    search,
    setSearch,
    creationDate,
    setCreationDate,
    fileType,
    selectedTags,
    clearFilter,
  } = useFilterContext()

  const { data: folderData, loading: folderLoading } =
    useQuery<GetFolderByIdQueryResponse>(GET_FOLDER_FILE_BY_ID, {
      variables: {
        id: folderId,
      },
    })

  const [executeQuery, { data, loading: fileLoading, error }] =
    useLazyQuery<GetAllFilesQueryResponse>(GET_ALL_FILES, {
      fetchPolicy: 'network-only',
      nextFetchPolicy: 'network-only',
    })

  useEffect(() => {
    if (id) {
      setSelectedProjectId(id)
    }
  }, [id])

  useEffect(() => {
    if (error) {
      console.log('error', JSON.stringify(error))
      Toast.show({
        type: 'error',
        text1: t('Docs.errorTitle'),
        text2: t('Docs.errorDescTitle'),
        position: 'bottom',
      })
    }
  }, [error])

  const onRefresh = () => {
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        folderId,
        search: search || '',
        fromDate: creationDate?.[0],
        toDate: creationDate?.[1],
        fileType,
        tags: selectedTags?.length ? selectedTags : undefined,
        skip: 0,
      },
    })
  }

  useEffect(() => {
    clearFilter()
    setSelectedProjectIdForTags(selectedProjectId)
    onRefresh()
  }, [selectedProjectId])

  const fetchMoreData = async () => {
    if (
      data?.getAllFiles.items.length &&
      !loadingMore &&
      data?.getAllFiles.items.length < data.getAllFiles.total
    ) {
      setLoadingMore(true)

      await executeQuery({
        variables: {
          projectId: selectedProjectId,
          folderId,
          search: search || '',
          fromDate: creationDate?.[0],
          toDate: creationDate?.[1],
          fileType,
          tags: selectedTags?.length ? selectedTags : undefined,
          skip: data.getAllFiles.items.length,
        },
      })

      setLoadingMore(false)
    }
  }

  const filesData: GetAllFiles = data?.getAllFiles || { total: 0, items: [] }

  const [isPostFileModalOpen, setIsPostFileModalOpen] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const onApplyFilters = () => {
    setShowFiltersModal(false)
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        folderId,
        search: search || '',
        fromDate: creationDate?.[0],
        toDate: creationDate?.[1],
        fileType,
        tags: selectedTags?.length ? selectedTags : undefined,
        skip: 0,
      },
    })
  }

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.TASKS, notificationType)
    ) {
      onRefresh()
    }
  }, [notificationType, notificationId])

  const onEditAction = () => {
    setShowEditFolder(true)
  }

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

  const amount = useMemo(() => {
    if (search || creationDate?.length || fileType || selectedTags?.length) {
      return data?.getAllFiles?.total ? Math.min(data.getAllFiles.total, 99) : 0
    }
    return undefined
  }, [search, creationDate, fileType, selectedTags, data])

  const handleSearchChange = useCallback(
    (value: string) => setSearch(value),
    [setSearch],
  )

  const debouncedGettingProjects = useDebounce(onApplyFilters, 1000)

  useEffect(() => {
    debouncedGettingProjects()
  }, [search, creationDate, selectedTags])

  const Header = useMemo(
    () => (
      <View className="flex-col items-start justify-between mb-4 lg:mb-0">
        <View className="flex flex-row items-center">
          <Pressable
            onPress={closeFile}
            className="w-10 h-10 justify-center items-start"
          >
            <LeftArrowIcon />
          </Pressable>

          <Text variant={TextVariantTypes.BOLD_16} className="ml-3">
            {t('Docs.title', { name: folderData?.getFolderById.name })}
          </Text>
        </View>
        <View className="flex w-full flex-col lg:w-auto">
          <Text variant={TextVariantTypes.BOLD_16}>
            {t('Projects.filters.title')}
          </Text>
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
            <View className="-mr-2 hidden lg:flex w-full lg:w-[220px]">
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
            <View className="hidden lg:flex flex-row gap-2 items-end">
              {role === UserRole.OWNER && (
                <Pressable
                  onPress={onEditAction}
                  className=" h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-brown px-2 xl:m-0 xl:w-auto"
                >
                  <Text variant={TextVariantTypes.WHITE_17}>
                    {t('Docs.editFolder')}
                  </Text>
                  <EditIcon width="16" height="16" fill="white" />
                </Pressable>
              )}
              <Pressable
                onPress={onAddAction}
                className=" h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 xl:w-auto"
              >
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('Docs.addDoc')}
                </Text>
                <AddProjectIcon />
              </Pressable>
          
            </View>
          </View>
            <View className="w-full lg:hidden flex flex-row gap-2 items-end">
              {role === UserRole.OWNER && (
                <Pressable
                  onPress={onEditAction}
                  className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-brown px-2 xl:m-0 xl:w-auto"
                >
                  <Text variant={TextVariantTypes.WHITE_17}>
                    {t('Docs.editFolder')}
                  </Text>
                  <EditIcon width="16" height="16" fill="white" />
                </Pressable>
              )}
              <Pressable
                onPress={onAddAction}
                className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 xl:w-auto"
              >
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('Docs.addDoc')}
                </Text>
                <AddProjectIcon />
              </Pressable>
              <View className="flex">
                <CustomIconWithAmount
                  amount={amount}
                  open={() => setShowFiltersModal(true)}
                />
              </View>
            </View>
        </View>
      </View>
    ),
    [search, creationDate, amount, folderData],
  )

  return (
    <View className="flex-1 w-full">
      {fileLoading || tagsLoading || folderLoading ? (
        <View className="items-center justify-center">
          <Spinner size="large" status="basic" />
        </View>
      ) : (
        <FlatList<FileDto>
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
                <Text
                  className="w-full text-center"
                  variant={TextVariantTypes.NEUTRAL_18}
                >
                  {t('Files.empty')}
                </Text>
              </View>
            </View>
          }
          onScroll={handleScroll}
          data={filesData.items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 150 }}
          onEndReached={fetchMoreData}
          onEndReachedThreshold={0}
          ListFooterComponent={() =>
            loadingMore ? <ActivityIndicator size="large" /> : null
          }
          renderItem={({ item }) => (
            <Feed
              type={FeedType.FILE}
              key={item.id}
              {...item}
              refetchFeeds={() => onRefresh()}
            />
          )}
        />
      )}
      {showScrollToTop && (
        <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
          <ScrollUpIcon />
        </Pressable>
      )}

      <PostFileModal
        isOpen={isPostFileModalOpen}
        setIsOpen={setIsPostFileModalOpen}
        selectedProjectId={selectedProjectId}
        folderId={folderId as string}
        projects={projects}
        onDone={onRefresh}
      />
      <AddFolderFileModal
        isOpen={showEditFolder}
        setIsOpen={setShowEditFolder}
        selectedProjectId={selectedProjectId}
        projects={projects}
        edit
        folderId={folderId as string}
        folderName={folderData?.getFolderById.name}
        users={folderData?.getFolderById.users}
        onDone={onRefresh}
      />
      <FiltersModal
        isOpen={showFiltersModal}
        onApply={onApplyFilters}
        searchShow
        creationDateShow
        selectedTagsShow
        fileTypeShow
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

export default FileContent
