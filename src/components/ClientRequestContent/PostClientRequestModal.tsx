import { useMutation } from "@apollo/client";
import AssigneePickerModal from "@components/TaskContent/AssigneePickerModal";
import { UserDto } from "@/apollo/shared/model";
import AddMembersSectionWrapper from "@components/CreateProject/AddMembersSectionWrapper";
import MemberDescription from "@components/CreateProject/MemberDescription";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Animated, { LinearTransition, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import HeaderNav from "@components/shared/HeaderNav";
import ProjectsDropdown from "@components/shared/ProjectsDropdown";
import Text from "@components/shared/Text";
import Colors from "@constants/colors";
import { TextVariantTypes } from "@constants/textVariants";
import { useUploadFilesStore } from "@store/uploadFiles";
import { Spinner } from "@ui-kitten/components";
import Toast from "react-native-toast-message";

import { CREATE_CLIENT_REQUEST } from "@/apollo/queries/clientRequest.schema";
import { ProjectDTO } from "@/apollo/queries/projects.schema";
import { UserRole } from "@config/model/userRole";
import FilePicker from "@components/OverviewScreen/FilePicker";

interface PostFileModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const PostClientRequest = ({
  isOpen,
  setIsOpen,
  selectedProjectId: initialSelectedProjectId,
  projects,
  onDone,
}: PostFileModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createClientRequest, { loading }] = useMutation(CREATE_CLIENT_REQUEST)
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
    .filter((file) => !!file.id)
    .map((file) => file.id)

  const uploadedFilesWithIds = useUploadFilesStore((state) => state.selectedFiles)
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [description, setDescription] = useState('')
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const [selectAssignee, setSelectedAssignee] = useState<UserDto | undefined>()

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const closeModal = useCallback(() => {
    setSelectedProjectId('')
    setDescription('')
    setSelectedAssignee(undefined)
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

    createClientRequest({
      variables: {
        projectId,
        description,
        uploadedFiles,
        assigneeId: selectAssignee?.userId,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('ClientRequest.post.success'),
          position: 'bottom',
        })
        closeModal()
        onDone()
      })
      .catch((err) => {
        Toast.show({
          type: 'error',
          text1: t('ClientRequest.post.error'),
          position: 'bottom',
        })
        console.log(JSON.stringify(err, null, 2))
      })
  }

  const canAddUpdate = useMemo(
    () =>
      selectedProjectId && selectAssignee && uploadedFilesWithIds.length === uploadedFiles.length,
    [selectedProjectId, selectAssignee, uploadedFiles, uploadedFilesWithIds]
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
              extraScrollHeight={-300}
              contentContainerStyle={{
                flexGrow: 1,
                width: '100%',
                alignItems: 'center',
              }}
            >
              <View className="w-full flex-1 rounded-[8px] px-2 py-3 lg:m-7 lg:w-[600px] lg:px-0 lg:px-[24px]">
                <View className="h-auto rounded-[8px] border border-inactive bg-white px-4 py-4 lg:mx-7">
            <HeaderNav label={t('ClientRequest.add')} closeCallback={closeModal} />

            <ProjectsDropdown
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={changeSelectedId}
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

              <AddMembersSectionWrapper
                handleAddMembersButton={() => setShowAssigneeModal(true)}
                label={t('ClientRequest.feed.executive')}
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
                  <Text variant={TextVariantTypes.WHITE_17}>{t('ClientRequest.add')}</Text>
                )}
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
      {showAssigneeModal && (
        <AssigneePickerModal
          assigneeIdSelected={selectAssignee?.id}
          isModalOpen={showAssigneeModal}
          setIsModalOpen={setShowAssigneeModal}
          setAssignee={(user) => setSelectedAssignee(Array.isArray(user) ? user[0] : user)}
          projectId={selectedProjectId}
          onlyUserType={UserRole.OWNER}
        />
      )}
    </Modal>
  )
}

export default PostClientRequest
