import FilePicker from '@components/OverviewScreen/FilePicker'
import { useUploadFilesStore } from '@store/uploadFiles'
import { useMutation } from '@apollo/client'
import CloseIcon from '@assets/icons/closeIcon.svg'
import { Spinner } from '@ui-kitten/components'

import Toast from 'react-native-toast-message'
import { CREATE_FILE } from '@/apollo/queries/docs.schema'
import {
  useTagsContext,
  useTagsDataContext,
} from '@components/Tags/TagsProvider'
import TagsSelector from '@components/Tags/TagsSelector'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

import { ProjectDTO } from '@/apollo/queries/projects.schema'

interface PostFileModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  folderId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const PostFileModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId: initialSelectedProjectId,
  folderId,
  projects,
  onDone,
}: PostFileModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createFile, { loading }] = useMutation(CREATE_FILE)
  const { selectedTags, clearSelectedTags } = useTagsContext()
  const { setSelectedProjectId: setSelectedProjectIdForTags } =
    useTagsDataContext()
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
    .filter((file) => !!file.id)
    .map((file) => file.id)

  const uploadedFilesWithIds = useUploadFilesStore(
    (state) => state.selectedFiles,
  )
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [title, setTitle] = useState('')

  const closeModal = useCallback(() => {
    setTitle('')
    setSelectedProjectId('')
    setIsOpen(false)
    clearUploadedFiles()
    onDone()
    clearSelectedTags()
  }, [])

  const handleAddUpdate = () => {
    const projectId = selectedProjectId
    const project = projects.find((project) => project.id === projectId)
    console.log('pkb734 project', project)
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
    createFile({
      variables: {
        projectId,
        folderId,
        title,
        uploadedFiles,
        tags: selectedTags.map((tag) => tag.id),
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Docs.addSuccess', { title }),
          position: 'bottom',
        })
        closeModal()
      })
      .catch(() => {
        Toast.show({
          type: 'error',
          text1: t('Docs.addError'),
          position: 'bottom',
        })
      })
  }

  const canAddUpdate = useMemo(
    () =>
      selectedProjectId &&
      title &&
      uploadedFiles.length > 0 &&
      uploadedFilesWithIds.length === uploadedFiles.length,
    [selectedProjectId, title, uploadedFiles, uploadedFilesWithIds],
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
              <View className="flex-row items-center justify-between px-5">
                <Text variant={TextVariantTypes.DEFAULT_18}>{t('Docs.add')}</Text>
                <Pressable onPress={closeModal}>
                  <CloseIcon />
                </Pressable>
              </View>

              <View className="border-0.5 mx-5 my-3 border-inactive" />

              <View className="px-5">
              <InputWithLabel
                inputLabel={t('Overview.PostUpdate.title')}
                value={title}
                handleValueChange={setTitle}
              />

              <View className="mb-4">
                <TagsSelector />
              </View>

              <FilePicker setIsOpen={setIsOpen} />
              </View>

             
            </View>
          </View>
        </KeyboardAwareScrollView>
        <View className="w-full flex-1 items-center justify-center">
              <Pressable
                  onPress={handleAddUpdate}
                  disabled={!canAddUpdate}
                  style={{
                    backgroundColor: canAddUpdate
                      ? Colors.mainAccent
                      : Colors.inactive,
                  }}
                  className="h-40px w-[80%] items-center justify-center rounded-[8px] bg-mainAccent"
                >
                  {loading ? (
                    <Spinner status="basic" />
                  ) : (
                    <Text variant={TextVariantTypes.WHITE_17}>
                      {t('Docs.add')}
                    </Text>
                  )}
                </Pressable>
              </View>
      </KeyboardAvoidingView>
      </SafeAreaView>
      </View>
    </Modal>
  )
}

export default PostFileModal
