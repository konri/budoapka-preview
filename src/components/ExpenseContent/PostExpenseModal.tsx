import { useMutation } from '@apollo/client'
import AddMembersSectionWrapper from '@components/CreateProject/AddMembersSectionWrapper'
import MemberDescription from '@components/CreateProject/MemberDescription'
import FilePicker from '@components/OverviewScreen/FilePicker'
import AssigneePickerModal from '@components/TaskContent/AssigneePickerModal'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, TextInput, View } from 'react-native'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'
import Animated, {
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { CREATE_EXPENSE } from "@/apollo/queries/expense.schema";

interface PostExpenseModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const PostExpenseModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId: initialSelectedProjectId,
  projects,
  onDone,
}: PostExpenseModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createExpense, { loading }] = useMutation(CREATE_EXPENSE)
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
    .filter((file) => !!file.id)
    .map((file) => file.id)

  const uploadedFilesWithIds = useUploadFilesStore((state) => state.selectedFiles)
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [title, setTitle] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const closeModal = useCallback(() => {
    setSelectedProjectId('')
    setTitle('')
    setPrice('')
    setDescription('')
    setIsOpen(false)
    clearUploadedFiles()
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

    createExpense({
      variables: {
        projectId,
        title,
        price: parseFloat(price) || 0,
        description,
        uploadedFiles,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Expense.post.success'),
          position: 'bottom',
        })
        closeModal()
        onDone()
      })
      .catch((err) => {
        Toast.show({
          type: 'error',
          text1: t('Expense.post.error'),
          position: 'bottom',
        })
        console.log(JSON.stringify(err, null, 2))
      })
  }

  const canAddUpdate = useMemo(
    () =>
      selectedProjectId &&
      title &&
      description &&
      uploadedFilesWithIds.length === uploadedFiles.length,
    [selectedProjectId, title, description, uploadedFiles, uploadedFilesWithIds]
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
          keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 20}
        >
          <KeyboardAwareScrollView 
            extraHeight={-200} 
            extraScrollHeight={-350}
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}
          >
            <View className="w-full flex-1 rounded-[8px] px-2 py-3 lg:m-7 lg:w-[600px] lg:px-0 lg:px-[24px]">
          <View className="h-auto rounded-[8px] border border-inactive bg-white px-4 py-4 lg:mx-7">
            <HeaderNav label={t('Expense.add')} closeCallback={closeModal} />

            <ProjectsDropdown
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={changeSelectedId}
            />

            <InputWithLabel
              inputLabel={t('Expense.post.title')}
              value={title}
              placeholder={t('Expense.post.titlePlaceholder')}
              handleValueChange={setTitle}
            />

            <Animated.View layout={LinearTransition} className="flex-1">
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

              <InputWithLabel
                inputLabel={t('Expense.post.price')}
                value={price}
                isNumeric
                placeholder={t('Expense.post.pricePlaceholder')}
                keyboardType="numeric"
                handleValueChange={setPrice}
              />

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
                  <Text variant={TextVariantTypes.WHITE_17}>{t('Expense.add')}</Text>
                )}
              </Pressable>
            </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      </View>
    </Modal>
  )
}

export default PostExpenseModal
