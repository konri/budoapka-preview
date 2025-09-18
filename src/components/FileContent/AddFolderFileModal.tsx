import { useMutation } from '@apollo/client'
import AddMembersSectionWrapper from '@components/CreateProject/AddMembersSectionWrapper'
import MemberDescription from '@components/CreateProject/MemberDescription'
import { CheckBox } from '@components/RegisterScreen/Checkbox'
import AssigneePickerModal from '@components/TaskContent/AssigneePickerModal'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Toast from 'react-native-toast-message'

import { CREATE_FOLDER_FILE, UPDATE_FOLDER_FILE } from '@/apollo/queries/docs.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { UserDto } from '@/apollo/shared/model'

interface FolderFileModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
  edit?: boolean
  folderId?: string
  folderName?: string
  users: UserDto[]
}

const AddFolderFileModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId: initialSelectedProjectId,
  projects,
  onDone,
  edit,
  folderId,
  folderName,
  users,
}: FolderFileModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createFolder, { loading }] = useMutation(CREATE_FOLDER_FILE)
  const [updateFolder, { loading: updateLoading }] = useMutation(UPDATE_FOLDER_FILE)

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [name, setName] = useState('')
  const [allAccess, setAllAccess] = useState(true)
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const [selectAssignee, setSelectedAssignee] = useState<UserDto[]>([])

  useEffect(() => {
    if (edit) {
      setName(folderName || '')
      setSelectedProjectId(selectedProjectId)
      setSelectedAssignee(users || [])
      setAllAccess(users?.length === 0)
    }
  }, [folderName, users, edit, selectedProjectId])
  const closeModal = useCallback(() => {
    setName('')
    setSelectedProjectId('')
    setSelectedAssignee([])
    setAllAccess(true)
    setIsOpen(false)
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
          isCompanyExpired: false,
          companyId: project.company.id,
          projectId: project.id,
          projectName: project.name,
          companyName: project.company.name,
          logoPath: project.company.logo?.filePath,
        },
      })
      return
    }

    if (!edit) {
      createFolder({
        variables: {
          projectId,
          name,
          userIds: allAccess ? [] : selectAssignee.map((assignee) => assignee.userId),
        },
      })
        .then(() => {
          Toast.show({
            type: 'success',
            text1: t('FolderFiles.add.success', { name }),
            position: 'bottom',
          })
          closeModal()
          onDone()
        })
        .catch((err) => {
          Toast.show({
            type: 'error',
            text1: t('FolderFiles.add.error', { name }),
            position: 'bottom',
          })
          console.log(JSON.stringify(err, null, 2))
        })
    } else {
      updateFolder({
        variables: {
          id: folderId,
          name,
          userIds: selectAssignee.map((assignee) => assignee.userId),
        },
      })
        .then(() => {
          Toast.show({
            type: 'success',
            text1: t('FolderFiles.add.success', { name }),
            position: 'bottom',
          })
          closeModal()
          onDone()
        })
        .catch((err) => {
          Toast.show({
            type: 'error',
            text1: t('FolderFiles.add.error', { name }),
            position: 'bottom',
          })
          console.log(JSON.stringify(err, null, 2))
        })
    }
  }

  const canAddUpdate = useMemo(
    () => selectedProjectId && name && (allAccess || (!allAccess && selectAssignee.length > 0)),
    [selectedProjectId, name, allAccess, selectAssignee]
  )

  const handleRemoveMember = useCallback(
    (assigne: UserDto) => {
      setSelectedAssignee((prevAssignees) =>
        prevAssignees.filter((member) => member.id !== assigne.id)
      )
    },
    [selectAssignee]
  )

  const changeSelectedId = useCallback((id: string) => {
    setSelectedProjectId(id)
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
          keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 20}
        >
          <KeyboardAwareScrollView 
            extraHeight={-200} 
            extraScrollHeight={-250}
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}
          >
            <View className="lg:m-7 w-full flex-1 rounded-[8px] px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
              <View className="lg:mx-7 h-auto rounded-[8px] border border-inactive bg-white px-4 py-4">
                <HeaderNav label={t(edit ? 'FolderFiles.edit.title' : 'FolderFiles.add.title')} closeCallback={closeModal} />

            <ProjectsDropdown
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={changeSelectedId}
            />

            <InputWithLabel
              inputLabel={t('FolderFiles.add.name')}
              value={name}
              placeholder={t('FolderFiles.add.namePlaceholder')}
              handleValueChange={setName}
            />

            <Pressable
              className="flex w-full flex-row items-center my-2"
              onPress={() => setAllAccess(!allAccess)}>
              <CheckBox checked={allAccess} />
              <Text variant={TextVariantTypes.BOLD_12} className="px-3">
                {t('FolderFiles.allAccess')}
              </Text>
            </Pressable>

            <View className={allAccess ? 'opacity-50' : 'opacity-100'}>
              <AddMembersSectionWrapper
                handleAddMembersButton={() => !allAccess && setShowAssigneeModal(true)}
                label={t('FolderFiles.access')}
                isEditable>
                {selectAssignee.length > 0 &&
                  selectAssignee.map((assigne) => (
                    <MemberDescription
                      picture={assigne.picture}
                      name={assigne.name}
                      email={assigne.email}
                      handleRemoveMember={() => handleRemoveMember(assigne)}
                    />
                  ))}
              </AddMembersSectionWrapper>
            </View>
           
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
                  <Text variant={TextVariantTypes.WHITE_17}>
                    {t(edit ? 'FolderFiles.add.edit' : 'FolderFiles.add.title')}
                  </Text>
                )}
              </Pressable>
            </View>
        </KeyboardAvoidingView>

        {showAssigneeModal && (
          <AssigneePickerModal
            assigneeIdSelected={selectAssignee.map((assignee) => assignee.id)}
            isModalOpen={showAssigneeModal}
            setIsModalOpen={setShowAssigneeModal}
            setAssignee={setSelectedAssignee}
            projectId={selectedProjectId}
            multiSelection
            noSelectionItem={false}
          />
        )}
        </SafeAreaView>
      </View>
    </Modal>
  )
}

export default AddFolderFileModal
