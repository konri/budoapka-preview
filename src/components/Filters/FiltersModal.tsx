import CloseIcon from '@assets/icons/closeIcon.svg'
import AssigneeSelector from '@components/Filters/AssigneeSelector'
import DateRangeSelector from '@components/Filters/DateRangeSelector'
import FilterBoolSelector from '@components/Filters/FilterBoolSelector'
import FilterColorSelector from '@components/Filters/FilterColorSelector'
import FilterItemsSelector from '@components/Filters/FilterItemsSelector'
import { FileType, useFilterContext } from '@components/Filters/FiltersProvider'
import { useTagsDataContext } from '@components/Tags/TagsProvider'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import React, { useCallback } from 'react'
import { Modal, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import { TextVariantTypes } from '@constants/textVariants'
import { useTranslation } from 'react-i18next'

import { TagDTO } from '@/apollo/queries/tags.scehma'

import { ProjectState } from '@config/model/project'
import { TaskState } from '@config/model/taskState'
import { TaskStatusBadge } from "@components/shared/TaskStatusDropdown";
import { ProjectStatusBadge } from "@components/ProjectsContent/ProjectStateModal";

interface FiltersModalProps {
  isOpen: boolean
  searchShow?: boolean
  projectId?: string
  selectedColorShow?: boolean
  selectedMyProjectsShow?: boolean
  projectStateShow?: boolean
  creationDateShow?: boolean
  dueDateShow?: boolean
  selectedTagsShow?: boolean
  fileTypeShow?: boolean
  taskStatusShow?: boolean
  taskAssigneeShow?: boolean
  cities?: string[]
  onApply: () => void
}

const FiltersModal = ({
                        isOpen,
                        projectId,
                        searchShow,
                        creationDateShow,
                        dueDateShow,
                        selectedTagsShow,
                        fileTypeShow,
                        selectedMyProjectsShow,
                        projectStateShow,
                        cities,
                        taskStatusShow,
                        taskAssigneeShow,
                        selectedColorShow,

                        onApply,
                      }: FiltersModalProps) => {
  const {
    creationDate,
    search,
    setSearch,
    dueDate,
    fileType,
    taskStatus,
    taskAssignee,
    selectedTags,
    setFileType,
    setTaskStatus,
    toggleSelectTag,
    setTaskAssignee,
    setCreationDate,
    setDueDate,
    color,
    setColor,
    onlyMyProject,
    setOnlyMyProject,
    projectStatus,
    setProjectStatus,
    city,
    setCity,
    clearFilter,
  } = useFilterContext()

  const { tags } = useTagsDataContext()
  const { t } = useTranslation()

  const handleAddUpdate = useCallback(() => {
    onApply()
  }, [])

  return (
      <Modal animationType="slide" transparent visible={isOpen}>
        <View className="flex-1 bg-black/50 backdrop-blur-sm">
          <SafeAreaView className="flex-1">
            <ScrollView
                className="flex-1"
                contentContainerStyle={{
                  flexGrow: 1,
                  width: '100%',
                  alignItems: 'center',
                }}>
          <View className="lg:m-7 w-full flex-1 rounded-[8px] px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
            <View className="lg:mx-7 h-auto rounded-[8px] border border-inactive bg-white px-4 py-4">
              <View className="flex-row items-center justify-between px-5">
                <Text variant={TextVariantTypes.DEFAULT_18}>{t('FilterModal.title')}</Text>
                <Pressable onPress={onApply}>
                  <CloseIcon />
                </Pressable>
              </View>

              <View className="border-0.5 my-3 border-inactive " />
              <ScrollView className="my-3 px-5 scrollbar-hide">
                {searchShow && (
                    <>
                      <InputWithLabel
                          inputLabel={t('FilterModal.search')}
                          value={search}
                          handleValueChange={setSearch}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {creationDateShow && (
                    <>
                      <DateRangeSelector
                          name={t('FilterModal.creationDate')}
                          dateRanges={creationDate}
                          onSelect={(dateRanges) => setCreationDate(dateRanges)}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {dueDateShow && (
                    <>
                      <DateRangeSelector
                          name={t('FilterModal.dueDate')}
                          dateRanges={dueDate}
                          onSelect={(dateRanges) => setDueDate(dateRanges)}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {selectedColorShow && (
                    <>
                      <FilterColorSelector
                          color={color}
                          onSelect={setColor}
                          name={t('FilterModal.color')}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {selectedMyProjectsShow && (
                    <>
                      <FilterBoolSelector
                          selected={onlyMyProject}
                          onSelect={setOnlyMyProject}
                          name={t('FilterModal.myProjects')}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {selectedTagsShow && (
                    <>
                      <FilterItemsSelector
                          name={t('FilterModal.tags')}
                          items={tags.map((tag: TagDTO) => ({
                            id: tag.id,
                            title: t(`Tags.hashtags.${tag.name}`, tag.name),
                          }))}
                          selectedIds={selectedTags}
                          onSelect={(selectedId: string) => toggleSelectTag(selectedId)}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {fileTypeShow && (
                    <>
                      <FilterItemsSelector
                          name={t('FilterModal.fileType')}
                          items={Object.keys(FileType).map((fileType) => ({
                            id: fileType,
                            title: t(`Filetype.${fileType}`, fileType),
                          }))}
                          selectedIds={fileType ? [fileType as string] : []}
                          onSelect={(fileType: string) => setFileType(fileType as FileType)}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {projectStateShow && (
                    <>
                      <FilterItemsSelector
                          name={t('FilterModal.projectState')}
                          items={Object.keys(ProjectState).map((state) => ({
                            id: state,
                            title: t(`Projects.state.${state}`, state),
                            component: <ProjectStatusBadge status={state as ProjectState} />,
                          }))}
                          selectedIds={projectStatus ? [projectStatus as string] : []}
                          onSelect={(projectStatus: string) =>
                              setProjectStatus(projectStatus as ProjectState)
                          }
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {taskStatusShow && (
                    <>
                      <FilterItemsSelector
                          name={t('FilterModal.taskStatus')}
                          items={Object.keys(TaskState).map((state) => ({
                            id: state,
                            title: t(`Tasks.state.${state}`, state),
                            component: <TaskStatusBadge status={state as TaskState} />,
                          }))}
                          selectedIds={taskStatus ? [taskStatus as string] : []}
                          onSelect={(taskStatus: string) => setTaskStatus(taskStatus as TaskState)}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
                {taskAssigneeShow && <AssigneeSelector projectId={projectId!} />}
                {cities && cities.length && (
                    <>
                      <FilterItemsSelector
                          name={t('FilterModal.cities')}
                          items={cities.map((state) => ({
                            id: state,
                            title: state,
                          }))}
                          selectedIds={city ? [city] : []}
                          onSelect={(city: string) => setCity(city)}
                      />
                      <View className="border-0.5 my-3 w-full border-inactive" />
                    </>
                )}
              </ScrollView>

              <View className="mb-0 mb-2 w-full px-5">
                <Pressable
                    onPress={handleAddUpdate}
                    className="h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
                  <Text variant={TextVariantTypes.WHITE_17}>{t('FilterModal.apply')}</Text>
                </Pressable>
                <Pressable
                    onPress={clearFilter}
                    className="h-40px w-full items-center justify-center rounded-[8px]">
                  <Text variant={TextVariantTypes.NEUTRAL_16}>{t('FilterModal.clear')}</Text>
                </Pressable>
              </View>
            </View>
          </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
  )
}

export default FiltersModal
