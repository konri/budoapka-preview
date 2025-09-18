import { useLazyQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import SearchIcon from '@assets/icons/search.svg'
import CustomIconWithAmount from '@components/Filters/CustomIconWithAmount'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import FiltersModal from '@components/Filters/FiltersModal'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { useTagsDataContext } from '@components/Tags/TagsProvider'
import PostTaskModal from '@components/TaskContent/PostTaskModal'
import TaskItemList from '@components/TaskContent/TaskItemList'
import InputWithLabel from '@components/shared/InputWithLabel'
import TaskStatusDropdown from '@components/shared/TaskStatusDropdown'
import Text from '@components/shared/Text'
import { Screens } from '@config/model/screens'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { components } from '@eva-design/eva/mapping'
import { useSubscriptionCompanyStore } from '@store/subscription'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { router, useLocalSearchParams } from 'expo-router'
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

import { ProjectDTO } from '@/apollo/queries/projects.schema'
import {
  GET_ALL_TASKS,
  GetAllTasks,
  GetAllTasksQueryResponse,
  TaskDto,
} from '@/apollo/queries/tasks.schema'
import { isNotificationToScreen } from '@/services/notification'
import { useDebounce } from '@/services/useDebounce'

interface TaskContentProps {
  projects: ProjectDTO[]
  onlyMyTasks?: boolean
}

const TaskContent = ({ projects, onlyMyTasks }: TaskContentProps) => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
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
  const [showFiltersModal, setShowFiltersModal] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  useEffect(() => {
    if (id && id !== selectedProjectId) {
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

  const {
    search,
    setSearch,
    creationDate,
    dueDate,
    setCreationDate,
    taskAssignee: taskAssigneeFromFilter,
    taskStatus,
    setTaskStatus,
    selectedTags,
    clearFilter,
  } = useFilterContext()
  const taskAssignee = useMemo(() => {
    if (onlyMyTasks) {
      return [{ userId }]
    }
    return taskAssigneeFromFilter
  }, [userId, taskAssigneeFromFilter])

  const [executeQuery, { data, loading: tasksLoading, error }] =
      useLazyQuery<GetAllTasksQueryResponse>(GET_ALL_TASKS, {
        fetchPolicy: 'network-only',
        nextFetchPolicy: 'network-only',
      })

  useEffect(() => {
    clearFilter()
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        search: search && search.length ? search : '',
        assigneeIds:
            taskAssignee && taskAssignee.length
                ? taskAssignee.map((assignee) => `${assignee.userId}`)
                : undefined,
        tags: selectedTags && selectedTags.length ? selectedTags : undefined,
        status: taskStatus,
        fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
        toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
        fromDueDate: dueDate && dueDate.length > 0 ? dueDate[0] : undefined,
        toDueDate: dueDate && dueDate.length > 0 ? dueDate[1] : undefined,
        skip: 0,
      },
    })
  }, [selectedProjectId, onlyMyTasks])

  const onRefresh = () => {
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    setRefreshing(true)
    console.log('Refreshing tasks with filters:', taskAssignee)
    executeQuery({
      variables: {
        projectId: selectedProjectId,
        search: search && search.length ? search : '',
        assigneeIds:
            taskAssignee && taskAssignee.length
                ? taskAssignee.map((assignee) => `${assignee.userId}`)
                : undefined,
        tags: selectedTags && selectedTags.length ? selectedTags : undefined,
        status: taskStatus,
        fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
        toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
        fromDueDate: dueDate && dueDate.length > 0 ? dueDate[0] : undefined,
        toDueDate: dueDate && dueDate.length > 0 ? dueDate[1] : undefined,
        skip: 0,
      },
    }).then(() => setRefreshing(false))
  }

  const fetchMoreData = async () => {
    if (
        data?.getAllTasks.items.length &&
        !loadingMore &&
        data?.getAllTasks.items.length < data.getAllTasks.total
    ) {
      setLoadingMore(true)

      await executeQuery({
        variables: {
          projectId: selectedProjectId,
          search: search && search.length ? search : '',
          assigneeIds:
              taskAssignee && taskAssignee.length
                  ? taskAssignee.map((assignee) => `${assignee.userId}`)
                  : undefined,
          tags: selectedTags && selectedTags.length ? selectedTags : undefined,
          status: taskStatus,
          fromDate: creationDate && creationDate.length > 0 ? creationDate[0] : undefined,
          toDate: creationDate && creationDate.length > 0 ? creationDate[1] : undefined,
          fromDueDate: dueDate && dueDate.length > 0 ? dueDate[0] : undefined,
          toDueDate: dueDate && dueDate.length > 0 ? dueDate[1] : undefined,
          skip: data.getAllTasks.items.length,
        },
      })

      setLoadingMore(false)
    }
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

  const filesData: GetAllTasks = data?.getAllTasks || {
    total: 0,
    items: [],
  }

  const [isPostTaskModalOpen, setIsPostTaskModalOpen] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const onApplyFilters = () => {
    setShowFiltersModal(false)
    console.log('onApplyFilters called')
    onRefresh()
  }

  const onAddAction = () => {
    if (role === 'OWNER') {
      if (!isExpired) {
        setIsPostTaskModalOpen(true)
      } else {
        router.navigate({
          pathname: '/(withoutDrawer)/subscription/expired',
          params: { isCompanyExpired: true },
        })
      }
    } else {
      setIsPostTaskModalOpen(true)
    }
  }

  const amount = useMemo(() => {
    if (
        (search && search.length) ||
        (creationDate && creationDate.length > 0) ||
        (taskAssignee && taskAssignee.length > 0) ||
        (dueDate && dueDate.length > 0) ||
        (selectedTags && selectedTags.length) ||
        taskStatus
    ) {
      return data?.getAllTasks?.total
          ? data?.getAllTasks?.total > 99
              ? 99
              : data?.getAllTasks.total
          : 0
    }
    return undefined
  }, [search, creationDate, taskAssignee, dueDate, selectedTags, taskStatus, data])

  const handleSearchChange = useCallback(
      (value: string) => {
        setSearch(value)
      },
      [setSearch]
  )

  const debouncedGettingProjects = useDebounce(onApplyFilters, 1000)

  useEffect(() => {
    debouncedGettingProjects()
  }, [search, creationDate, selectedTags, taskStatus, taskAssignee])

  const Header = useMemo(() => {
    return (
        <View className="mb-4 mt-5 flex-col items-start justify-between lg:mb-0">
          <View className="flex flex-row items-end lg:mb-4">
            <View className="hidden w-full flex-col lg:flex lg:w-auto">
              <Text variant={TextVariantTypes.BOLD_16}>{t('Projects.filters.title')}</Text>
              <View className="flex w-full flex-col items-start gap-2 lg:flex-row lg:w-auto">
                <View className="w-full lg:w-[200px]">
                  <InputWithLabel
                      placeholder={t('Project.filter.search.placeholder')}
                      iconLeft={<SearchIcon />}
                      value={search}
                      handleValueChange={handleSearchChange}
                      height={38}
                  />
                </View>
                <View className="-mr-2 hidden w-full lg:w-[220px] lg:flex">
                  <DateRangeSelector
                      dateRanges={creationDate}
                      onSelect={(dateRanges) => setCreationDate(dateRanges)}
                  />
                </View>
                <View className="w-full lg:w-[150px]">
                  <TaskStatusDropdown state={taskStatus} setSelectedProjectState={setTaskStatus} />
                </View>
                  <CustomIconWithAmount
                      amount={amount}
                      open={() => setShowFiltersModal(true)}
                  />
              {(role === UserRole.OWNER || role === UserRole.COOPERATOR) && (
                <View className="flex">
                  <Pressable
                      onPress={onAddAction}
                      className="h-[38px] flex w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 ">
                    <Text variant={TextVariantTypes.WHITE_17}>{t('Tasks.add')}</Text>
                    <AddProjectIcon />
                  </Pressable>
                </View>
            )}
              </View>
            </View>

           
          </View>
          <View className="flex w-full flex-row items-center justify-between lg:hidden">
            <CustomIconWithAmount amount={amount} open={() => setShowFiltersModal(true)} />
          </View>
          <View className="hidden h-[38px]  w-full flex-row rounded-tl-10px rounded-tr-10px border-l border-r border-t border-[#DCDCDC] bg-[#EAEAEA] lg:flex">
            <View className="flex w-[200px] items-center justify-center border-r border-[#DCDCDC] lg:w-[20%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.item.task')}</Text>
            </View>
            <View className="flex items-center justify-center border-r border-[#DCDCDC] lg:w-[100px] lg:w-[20%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.item.assignee')}</Text>
            </View>
            <View className="flex w-[150px] items-center justify-center border-r border-[#DCDCDC] lg:w-[20%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.item.tags')}</Text>
            </View>
            <View className="flex w-[150px] items-center justify-center border-r border-[#DCDCDC] lg:w-[20%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.item.dueDate')}</Text>
            </View>
            <View className="flex w-[100px] items-center justify-center border-r border-[#DCDCDC] lg:w-[10%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.item.status')}</Text>
            </View>
            <View className="flex w-[100px] justify-center border-r border-[#DCDCDC] px-3 lg:w-[10%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.item.action')}</Text>
            </View>
          </View>
        </View>
    )
  }, [amount, creationDate, search, setCreationDate, setSearch, taskStatus, t, role])
  return (
      <View className="flex-1 w-full">
        {tasksLoading || tagsLoading ? (
            <View className="items-center justify-center">
              <Spinner size="large" status="basic" />
            </View>
        ) : (
            <FlatList<TaskDto>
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
                        {t('Tasks.empty')}
                      </Text>
                    </View>
                  </View>
                }
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                keyExtractor={(item) => item.id}
                onEndReached={fetchMoreData}
                ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
                renderItem={({ item, index }) => (
                    <TaskItemList task={item} key={item.id} isDark={index % 2 === 1} refetch={onRefresh} />
                )}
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
              <Text variant={TextVariantTypes.WHITE_17}>{t('Tasks.add')}</Text>
              <AddProjectIcon />
            </Pressable>
        )}


        <PostTaskModal
            isOpen={isPostTaskModalOpen}
            setIsOpen={setIsPostTaskModalOpen}
            selectedProjectId={selectedProjectId}
            projects={projects}
            onDone={onRefresh}
        />
        <FiltersModal
            isOpen={showFiltersModal}
            onApply={onApplyFilters}
            searchShow
            creationDateShow
            dueDateShow
            selectedTagsShow
            taskAssigneeShow={!onlyMyTasks}
            taskStatusShow
            projectId={selectedProjectId}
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

export default TaskContent
