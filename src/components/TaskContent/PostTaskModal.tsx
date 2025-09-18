import FilePicker from '@components/OverviewScreen/FilePicker'
import { useUploadFilesStore } from '@store/uploadFiles'
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import Toast from 'react-native-toast-message'
import {
  useTagsContext,
  useTagsDataContext,
} from '@components/Tags/TagsProvider'
import TagsSelector from '@components/Tags/TagsSelector'
import CalendarIcon from '@assets/icons/calendarIcon.svg'
import CloseIcon from '@assets/icons/closeIcon.svg'
import CalendarPicker from '@components/Calendar/Calendar'
import { TaskState } from '@config/model/taskState'
import TaskStateModal from '@components/TaskContent/TaskStateModal'
import TaskStateIcon from '@components/TaskContent/TaskStateIcon'
import AssigneePickerModal from '@components/TaskContent/AssigneePickerModal'
import { UserDto } from '@/apollo/shared/model'
import AddMembersSectionWrapper from '@components/CreateProject/AddMembersSectionWrapper'
import MemberItem from '@components/CreateProject/MemberItem'
import MemberDescription from '@components/CreateProject/MemberDescription'
import { formatDate } from '@components/Filters/DateRangeSelector'
import InputWithLabel from '@components/shared/InputWithLabel'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, TextInput, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Animated, {
  LinearTransition,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated'

import { CREATE_TASK } from '@/apollo/queries/tasks.schema'
import { TaskStatusBadge } from "@components/shared/TaskStatusDropdown";
import HeaderNav from "@components/shared/HeaderNav";

interface PostFileModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const PostTaskModal = ({
                         isOpen,
                         setIsOpen,
                         selectedProjectId: initialSelectedProjectId,
                         projects,
                         onDone,
                       }: PostFileModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createTask, { loading }] = useMutation(CREATE_TASK)
  const { selectedTags, clearSelectedTags } = useTagsContext()
  const { setSelectedProjectId: setSelectedProjectIdForTags } = useTagsDataContext()
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
      .filter((file) => !!file.id)
      .map((file) => file.id)

  const uploadedFilesWithIds = useUploadFilesStore((state) => state.selectedFiles)
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState<number | undefined>()
  const [showCalendar, setShowCalendar] = React.useState(false)
  const [taskState, setTaskState] = useState<TaskState>(TaskState.TO_DO)
  const [showStateModal, setShowStateModal] = useState(false)
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const [selectAssignee, setSelectedAssignee] = useState<UserDto | undefined>()

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const onClear = () => {
    setDueDate(undefined)
    setShowCalendar(false)
  }
  const onApply = (selectedDays: number[]) => {
    setDueDate(selectedDays[0])
    setShowCalendar(false)
  }

  const closeModal = useCallback(() => {
    setTitle('')
    setSelectedProjectId('')
    setDescription('')
    setDueDate(undefined)
    setSelectedAssignee(undefined)
    setIsOpen(false)
    clearUploadedFiles()
    clearSelectedTags()
  }, [])

  const handleAddUpdate = () => {
    const projectId = selectedProjectId
    const project = projects.find((project) => project.id === projectId)
    if (!project) {
      return
    }

    if (project.isExpired) {
      setIsOpen(false)
      router.navigate({
        pathname: '/(withoutDrawer)/subscription/expired',
        params: {
          isCompanyExpired: 'false',
          companyId: project.company.id,
          projectId: project.id,
          projectName: project.name,
          companyName: project.company.name,
          logoPath: project.company.logo?.filePath,
        },
      })
      return
    }

    createTask({
      variables: {
        projectId,
        title,
        description,
        uploadedFiles,
        tags: selectedTags.map((tag) => tag.id),
        assigneeId: selectAssignee?.id,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        state: taskState,
      },
    })
        .then(() => {
          Toast.show({
            type: 'success',
            text1: t('Tasks.addSuccess', { title }),
            position: 'bottom',
          })
          closeModal()
          onDone()
        })
        .catch((err) => {
          Toast.show({
            type: 'error',
            text1: t('Tasks.addError'),
            position: 'bottom',
          })
          console.log(JSON.stringify(err, null, 2))
        })
  }

  const canAddUpdate = useMemo(
      () => selectedProjectId && title && uploadedFilesWithIds.length === uploadedFiles.length,
      [selectedProjectId, title, uploadedFiles, uploadedFilesWithIds]
  )

  const changeSelectedId = useCallback((id: string) => {
    setSelectedProjectIdForTags(id)
    setSelectedProjectId(id)
    clearSelectedTags()
  }, [])

  useEffect(() => {
    if (isOpen) {
      changeSelectedId(initialSelectedProjectId)
    }
  }, [initialSelectedProjectId, isOpen])

  return (
      <Modal animationType="slide" transparent visible={isOpen}>
        <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 20}
        >
          <KeyboardAwareScrollView 
            extraHeight={-200} 
            extraScrollHeight={-300}
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}
          >
          <View className="lg:m-7 w-full flex-1 rounded-[8px] px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
            <View className="lg:mx-7 h-auto rounded-[8px] border border-inactive bg-white px-4 py-4">
              <HeaderNav label={t('Tasks.add')} closeCallback={closeModal} />

              <ProjectsDropdown
                  projects={projects}
                  selectedProjectId={selectedProjectId}
                  setSelectedProjectId={changeSelectedId}
              />

              <Animated.View layout={LinearTransition} className="flex-1">
                <InputWithLabel
                    inputLabel={t('Tasks.PostUpdate.title')}
                    value={title}
                    placeholder={t('Tasks.PostUpdate.titlePlaceholder')}
                    handleValueChange={setTitle}
                />

                <Pressable onPress={() => setShowCalendar(true)}>
                  <Text variant={TextVariantTypes.INPUT_LABEL}>{t('Tasks.PostUpdate.dueDate')}</Text>
                  <View className="border z-40 my-2 mb-4 h-40px w-full flex-row items-center justify-between rounded-[8px] border-neutral bg-white px-3">
                    <Text
                        variant={TextVariantTypes.INPUT_LABEL}
                        className={dueDate ? 'text-black' : 'text-neutral'}>
                      {dueDate ? formatDate(new Date(dueDate)) : t('Tasks.dueDatePlaceholder')}
                    </Text>
                    <CalendarIcon />
                  </View>
                </Pressable>

                <View>
                  <Text variant={TextVariantTypes.INPUT_LABEL} className="mb-3">
                    {t('Overview.PostUpdate.description')}
                  </Text>
                  <Animated.View
                      style={[
                        animatedStyle,
                        {
                          maxHeight: 150,
                          borderRadius: 8,
                          borderWidth: 1,
                          borderColor: '#ccc',
                          paddingLeft: 10,
                          backgroundColor: '#fff',
                          marginBottom: 8,
                        },
                      ]}>
                    <TextInput
                        style={{
                          fontSize: 16,
                          
                          paddingVertical: 8,
                          backgroundColor: 'transparent',
                          width: '100%',
                        }}
                        value={description}
                        onChangeText={(val) => setDescription(val)}
                        placeholder={t('Overview.PostUpdate.descriptionPlaceholder')}
                        placeholderTextColor="#aeaeae"
                        multiline
                        
                        onFocus={() => (isFocused.value = true)}
                        onBlur={() => (isFocused.value = false)}
                        returnKeyType="done"
                        blurOnSubmit
                        onSubmitEditing={() => {
                          Keyboard.dismiss()
                        }}
                    />
                  </Animated.View>
                </View>

                <AddMembersSectionWrapper
                    handleAddMembersButton={() => setShowAssigneeModal(true)}
                    label={t('Tasks.assignee.label')}
                    isEditable>
                  {selectAssignee && (
                      <MemberDescription
                          picture={selectAssignee.picture}
                          name={selectAssignee.name}
                          email={selectAssignee.email}
                          handleRemoveMember={() => setSelectedAssignee(undefined)}
                      />
                  )}
                </AddMembersSectionWrapper>
                <Pressable
                    className="my-1 flex-row items-center justify-between"
                    onPress={() => setShowStateModal(true)}>
                  <Text variant={TextVariantTypes.DEFAULT_12}>{t('Tasks.state.label')}</Text>
                  <View className="flex-row items-center justify-between">
                    <TaskStatusBadge status={taskState} />
                  </View>
                </Pressable>
                <TagsSelector />

                <FilePicker setIsOpen={setIsOpen} />
              </Animated.View>

            </View>
          </View>
          </KeyboardAwareScrollView>
          <View className="w-full flex-1 items-center justify-center">
            <Pressable
                onPress={handleAddUpdate}
                disabled={!canAddUpdate}
                style={{
                  backgroundColor: canAddUpdate ? Colors.mainAccent : Colors.inactive,
                }}
                className="h-40px w-[80%] items-center justify-center rounded-[8px] bg-mainAccent">
              {loading ? (
                  <Spinner status="basic" />
              ) : (
                  <Text variant={TextVariantTypes.WHITE_17}>{t('Tasks.add')}</Text>
              )}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
        <CalendarPicker
            nonWorkingDays={[]}
            visible={showCalendar}
            singleDaySelection
            selectedDates={dueDate ? [dueDate] : []}
            onApply={onApply}
            onClear={onClear}
            onCancel={() => setShowCalendar(false)}
        />
        <TaskStateModal
            state={taskState}
            confirm={(state: TaskState) => {
              setTaskState(state)
              setShowStateModal(false)
            }}
            open={showStateModal}
            close={() => {
              setShowStateModal(false)
            }}
        />
        {showAssigneeModal && (
            <AssigneePickerModal
                assigneeIdSelected={selectAssignee?.id}
                isModalOpen={showAssigneeModal}
                setIsModalOpen={setShowAssigneeModal}
                setAssignee={(user) => setSelectedAssignee(Array.isArray(user) ? user[0] : user)}
                projectId={selectedProjectId}
            />
        )}
        </SafeAreaView>
        </View>
      </Modal>
  )
}

export default PostTaskModal
