import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Keyboard,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  TextInput,
  View,
} from 'react-native'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import CloseIcon from '@assets/icons/closeIcon.svg'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import { useTranslation } from 'react-i18next'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import Colors from '@constants/colors'
import FilePicker from '@components/OverviewScreen/FilePicker'
import { useUploadFilesStore } from '@store/uploadFiles'
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import Toast from 'react-native-toast-message'

import { useRouter } from 'expo-router'
import { CREATE_REVIEW } from '@/apollo/queries/reviews.schema'
import Rating from '@components/shared/Rating'
import { CheckBox } from '@components/RegisterScreen/Checkbox'

interface PostFileModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const PostReviewModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId: initialSelectedProjectId,
  projects,
  onDone,
}: PostFileModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createReview, { loading }] = useMutation(CREATE_REVIEW)

  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
    .filter((file) => !!file.id)
    .map((file) => file.id)

  const uploadedFilesWithIds = useUploadFilesStore(
    (state) => state.selectedFiles,
  )
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)

  const [internalServerError, setInternalServerError] = useState(false)
  const [isAlreadyExistError, setIsAlreadyExistError] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [comment, setComment] = useState('')
  const [rating, setRating] = useState(0)
  const [incognito, setIncognito] = useState(false)

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const closeModal = useCallback(() => {
    setComment('')
    setRating(0)
    setIncognito(false)
    setSelectedProjectId('')
    setIsOpen(false)
    clearUploadedFiles()
    onDone()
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
    createReview({
      variables: {
        projectId,
        comment,
        rating,
        incognito,
        uploadedFiles,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Review.post.success'),
          position: 'bottom',
        })
        closeModal()
      })
      .catch((e) => {
        if (e?.cause?.extensions?.exception?.status === 401) {
          setIsAlreadyExistError(true)
        } else {
          setInternalServerError(true)
        }
        console.error('Error creating review:', e)
        Toast.show({
          type: 'error',
          text1: t('Review.post.error'),
          position: 'bottom',
        })
      })
  }

  const canAddUpdate = useMemo(
    () =>
      selectedProjectId &&
      comment.length > 0 &&
      rating > 0 &&
      uploadedFilesWithIds.length === uploadedFiles.length,
    [selectedProjectId, rating, comment, uploadedFiles, uploadedFilesWithIds],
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
        <SafeAreaView className="flex-1">
          <View className="bg-mainBg rounded-20px m-7 py-3 flex-1 border border-inactive">
          <View className="px-5 flex-row justify-between items-center">
            <Text variant={TextVariantTypes.DEFAULT_18}>
              {t('Review.post.title')}
            </Text>
            <Pressable onPress={closeModal}>
              <CloseIcon />
            </Pressable>
          </View>

          <View className="border-inactive border-0.5 my-3 mx-5" />

          <ScrollView className="px-5">
            <ProjectsDropdown
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={changeSelectedId}
            />

            <View>
              <Text variant={TextVariantTypes.INPUT_LABEL} className="mb-3">
                {t('Review.item.descriptionLabel')}*
              </Text>
              <Animated.View
                style={[
                  animatedStyle,
                  {
                    maxHeight: 150,
                    borderRadius: 8,
                    borderStyle: 'solid',
                    paddingLeft: 10,
                    borderWidth: 1,
                    borderColor: '#ccc',
                    backgroundColor: '#fff',
                    marginBottom: 16,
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
                  value={comment}
                  onChangeText={(val) => setComment(val)}
                  placeholder={t('Overview.PostUpdate.descriptionPlaceholder')}
                  placeholderTextColor={'#aeaeae'}
                  multiline
                  
                  onFocus={() => (isFocused.value = true)}
                  onBlur={() => (isFocused.value = false)}
                  returnKeyType="done"
                  blurOnSubmit={true}
                  onSubmitEditing={() => {
                    Keyboard.dismiss()
                  }}
                />
              
              </Animated.View>
            </View>

            <Rating
              selected={rating}
              onSelect={(rating) => {
                setRating(rating)
              }}
            />

            <Pressable
              className="flex-row items-center mb-4"
              onPress={() => setIncognito(!incognito)}
            >
              <CheckBox checked={incognito} />
              <Text variant={TextVariantTypes.INPUT_LABEL_14} className="px-3">
                {t('Review.item.incognitoLabel')}
              </Text>
            </Pressable>

            <FilePicker
              setIsOpen={setIsOpen}
              onlyImages
              selectionImageLimit={6}
            />
          </ScrollView>

          <View className="px-5 absolute w-full bottom-20px">
            {isAlreadyExistError && (
              <View className="mb-3">
                <Text variant={TextVariantTypes.ERROR_14}>
                  {t('Review.post.alreadyExistError')}
                </Text>
              </View>
            )}

            {internalServerError && (
              <View className="mb-3">
                <Text variant={TextVariantTypes.ERROR_14}>
                  {t('Review.post.internalServerError')}
                </Text>
              </View>
            )}
            <Pressable
              onPress={handleAddUpdate}
              disabled={!canAddUpdate}
              style={{backgroundColor: canAddUpdate
                  ? Colors.mainAccent
                  : Colors.inactive,
              }}
              className="rounded-[8px] h-40px w-full bg-mainAccent justify-center items-center"
            >
              {loading ? (
                <Spinner status={'basic'} />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('Review.post.title')}
                </Text>
              )}
            </Pressable>
          </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  )
}

export default PostReviewModal
