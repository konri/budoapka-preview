import { useMutation } from '@apollo/client'
import CloseIcon from '@assets/icons/closeIcon.svg'
import FilePicker from '@components/OverviewScreen/FilePicker'
import {
  useTagsContext,
  useTagsDataContext,
} from '@components/Tags/TagsProvider'
import TagsSelector from '@components/Tags/TagsSelector'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  TextInput,
  View,
} from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated'

import { CREATE_FEED } from '@/apollo/queries/overview.schema'

import { useTranslation } from 'react-i18next'
import Colors from '@constants/colors'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'

import { ProjectDTO } from '@/apollo/queries/projects.schema'

import { useRouter } from 'expo-router'

interface PostUpdateModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId?: string
  initialDescription?: string
  projects: ProjectDTO[]
  refetchFeeds: () => void
}

const PostUpdateModal = ({
  isOpen,
  setIsOpen,
  initialDescription,
  selectedProjectId: initialSelectedProjectId,
  projects,
  refetchFeeds,
}: PostUpdateModalProps) => {
  const { t } = useTranslation()
  const { selectedTags, clearSelectedTags } = useTagsContext()
  const router = useRouter()
  const { setSelectedProjectId: setSelectedProjectIdForTags } =
    useTagsDataContext()
  const [createFeed, { loading }] = useMutation(CREATE_FEED)
  const uploadedFilesWithIds = useUploadFilesStore(
    (state) => state.selectedFiles,
  )
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
    .filter((file) => !!file.id)
    .map((file) => file.id)
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState(initialDescription)

  useEffect(() => {
    setDescription(initialDescription)
  }, [initialDescription])

  const closeModal = useCallback(() => {
    setTitle('')
    setDescription('')
    setSelectedProjectId('')
    setIsOpen(false)
    clearUploadedFiles()
    clearSelectedTags()
    refetchFeeds()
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
    createFeed({
      variables: {
        projectId,
        title,
        description,
        uploadedFiles,
        tags: selectedTags.map((tag) => tag.id),
      },
    })
      .then(() => {
        closeModal()
      })
      .catch((err) => console.log(JSON.stringify(err, null, 2)))
  }

  const canAddUpdate = useMemo(
    () =>
      selectedProjectId &&
      title &&
      description &&
      uploadedFilesWithIds.length === uploadedFiles.length,
    [selectedProjectId, title, uploadedFiles, uploadedFilesWithIds],
  )

  const changeSelectedId = useCallback((id: string) => {
    setSelectedProjectIdForTags(id)
    setSelectedProjectId(id)
    clearSelectedTags()
  }, [])

  useEffect(() => {
    if (isOpen && initialSelectedProjectId) {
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
            extraScrollHeight={-250}
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}
          >
            <View className="lg:m-7 w-full flex-1 rounded-[8px] px-2 lg:px-[24px] py-3 lg:w-[600px] lg:px-0">
              <View className="lg:mx-7 h-auto rounded-[8px] border border-inactive bg-white px-4 py-4">
               <HeaderNav
                label={t('Overview.PostUpdate.postUpdate')}
                closeCallback={closeModal}
              />

              <View className="border-0.5 mx-5 my-3 border-inactive" />

              <View className="px-5">
              <ProjectsDropdown
                projects={projects}
                selectedProjectId={selectedProjectId}
                setSelectedProjectId={changeSelectedId}
              />

              <InputWithLabel
                inputLabel={t('Overview.PostUpdate.title')}
                value={title}
                required
                handleValueChange={setTitle}
              />

              <View>
                <Text variant={TextVariantTypes.INPUT_LABEL} className="mb-3">
                  {t('Overview.PostUpdate.description')}*
                </Text>
                <Animated.View
                  style={[
                    animatedStyle,
                    {
                      maxHeight: 150,
                      borderRadius: 8,
                      paddingLeft: 10,
                      backgroundColor: '#fff',
                      marginBottom: 16,
                      borderWidth: 1,
                      borderColor: Colors.inactive,
                      borderStyle: 'solid',
                    },
                  ]}
                >
                  <TextInput
                    style={{
                      fontSize: 16,

                      paddingVertical: 8,
                      backgroundColor: 'transparent',
                      width: '100%',
                    }}
                    value={description}
                    onChangeText={(val) => setDescription(val)}
                    placeholder={t(
                      'Overview.PostUpdate.descriptionPlaceholder',
                    )}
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

              <View className="mb-4">
                <TagsSelector disable={!selectedProjectId} />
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
                      {t('Overview.PostUpdate.addUpdate')}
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

export default PostUpdateModal
