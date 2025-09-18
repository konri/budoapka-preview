import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Image,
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
import { useMutation } from '@apollo/client'
import { Spinner } from '@ui-kitten/components'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import Toast from 'react-native-toast-message'

import { useRouter } from 'expo-router'
import { CREATE_SHOPPING_ITEM } from '@/apollo/queries/shoppingList.schema'
import {
  useTagsContext,
  useTagsDataContext,
} from '@components/Tags/TagsProvider'
import ImagePicker from '@components/RegisterScreen/ImagePicker'
import { isValidUrl } from '@/services/file'
import InputWithLabel from '@components/shared/InputWithLabel'
import TagsSelector from '@components/Tags/TagsSelector'
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view'

interface PostFileModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const PostShoppingListItemModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId: initialSelectedProjectId,
  projects,
  onDone,
}: PostFileModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const { selectedTags, clearSelectedTags } = useTagsContext()
  const { setSelectedProjectId: setSelectedProjectIdForTags } =
    useTagsDataContext()

  const [createShoppingItem, { loading }] = useMutation(CREATE_SHOPPING_ITEM)

  const [internalServerError, setInternalServerError] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState('')

  const [isValidThumbnailUrl, setIsValidThumbnailUrl] = useState(true)

  const [name, setName] = useState('')
  const [price, setPrice] = useState<string>('')
  const [quantity, setQuantity] = useState('')
  const [link, setLink] = useState('')
  const [description, setDescription] = useState('')
  const [promotion, setPromotion] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState<string | null>(null)

  const nameRef = useRef<TextInput>(null)
  const thumbnailURLRef = useRef<TextInput>(null)
  const priceRef = useRef<TextInput>(null)
  const quantityRef = useRef<TextInput>(null)
  const linkRef = useRef<TextInput>(null)
  const descriptionRef = useRef<TextInput>(null)
  const promotionRef = useRef<TextInput>(null)

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })

  const closeModal = useCallback(() => {
    setName('')
    setPrice('')
    setQuantity('')
    setLink('')
    setDescription('')
    setPromotion('')
    setThumbnailUrl('')
    setThumbnailFile('')
    setSelectedProjectId('')
    setIsValidThumbnailUrl(true)
    clearSelectedTags()
    setIsOpen(false)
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
    createShoppingItem({
      variables: {
        projectId,
        name,
        price: parseFloat(price),
        quantity: parseInt(quantity, 10),
        link,
        description,
        promotion,
        thumbnailUrl,
        thumbnailFileId: thumbnailFile,
        tags: selectedTags.map((tag) => tag.id),
        isPurchased: false,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('ShoppingList.post.success'),
          position: 'bottom',
        })
        closeModal()
      })
      .catch((e) => {
        setInternalServerError(true)
        console.error('Error creating review:', e)
        Toast.show({
          type: 'error',
          text1: t('ShoppingList.post.error'),
          position: 'bottom',
        })
      })
  }

  const previewURL = useMemo(() => {
    if (thumbnailUrl && isValidUrl(thumbnailUrl)) {
      return (
        <View
          className={`items-center justify-center ${isValidThumbnailUrl ? 'h-[300px]' : 'h-[1px]'}`}
        >
          <Image
            source={{ uri: thumbnailUrl }}
            style={{
              resizeMode: 'contain',
            }}
            className="w-full h-full rounded-20px"
            onLoadStart={() => setIsValidThumbnailUrl(true)}
            onError={() => setIsValidThumbnailUrl(false)}
            onLoad={() => setIsValidThumbnailUrl(true)}
          />
        </View>
      )
    }
    if (thumbnailUrl) {
      setIsValidThumbnailUrl(false)
    }
    return null
  }, [thumbnailUrl, isValidThumbnailUrl])

  const invalidPreview = useMemo(() => {
    if (!isValidThumbnailUrl) {
      return (
        <View className="items-center justify-center h-[300px]">
          <Image
            source={require('@assets/img/invalidPhotoUrl.webp')}
            style={{
              resizeMode: 'contain',
              maxHeight: 300,
            }}
            className="w-full h-full rounded-20px"
          />
        </View>
      )
    }
  }, [isValidThumbnailUrl])

  const canAddUpdate = useMemo(
    () => selectedProjectId && name && price && quantity,
    [selectedProjectId, name, price, quantity],
  )

  const changeSelectedId = useCallback((id: string) => {
    setSelectedProjectId(id)
    setSelectedProjectIdForTags(id)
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
        <View className="bg-mainBg rounded-20px m-7 py-3 flex-1 border border-inactive">
          <View className="px-5 flex-row justify-between items-center">
            <Text variant={TextVariantTypes.DEFAULT_18}>
              {t('ShoppingList.post.title')}
            </Text>
            <Pressable onPress={closeModal}>
              <CloseIcon />
            </Pressable>
          </View>

          <View className="border-inactive border-0.5 my-3 mx-5" />

          <KeyboardAwareScrollView className="px-5">
            <ProjectsDropdown
              projects={projects}
              selectedProjectId={selectedProjectId}
              setSelectedProjectId={changeSelectedId}
            />

            <View>
              <InputWithLabel
                inputLabel={t('ShoppingList.item.name')}
                value={name}
                handleValueChange={setName}
                required
                ref={nameRef}
                returnKeyType="next"
                onSubmitEditing={() => thumbnailURLRef.current?.focus()}
              />

              <View className="flex flex-col">
                <InputWithLabel
                  inputLabel={t('ShoppingList.item.image')}
                  value={thumbnailUrl}
                  handleValueChange={setThumbnailUrl}
                  showErrorMessage={!isValidThumbnailUrl}
                  errorMessage={t('ShoppingList.item.invalidUrl')}
                  ref={thumbnailURLRef}
                  returnKeyType="next"
                  onSubmitEditing={() => priceRef.current?.focus()}
                />

                {invalidPreview}
                {previewURL}

                <View className="my-2 w-full border-0.5 border-inactive" />
                <ImagePicker
                  logoId={thumbnailFile}
                  setLogoId={setThumbnailFile}
                  showLabel={false}
                />
              </View>

              <InputWithLabel
                inputLabel={t('ShoppingList.item.price')}
                value={price}
                handleValueChange={setPrice}
                keyboardType="numeric"
                ref={priceRef}
                returnKeyType="next"
                onSubmitEditing={() => quantityRef.current?.focus()}
              />

              <InputWithLabel
                inputLabel={t('ShoppingList.item.quantity')}
                value={quantity}
                handleValueChange={setQuantity}
                keyboardType="numeric"
                ref={quantityRef}
                returnKeyType="next"
                onSubmitEditing={() => linkRef.current?.focus()}
              />

              <InputWithLabel
                inputLabel={t('ShoppingList.item.link')}
                value={link}
                handleValueChange={setLink}
                ref={linkRef}
                returnKeyType="next"
                onSubmitEditing={() => descriptionRef.current?.focus()}
              />

              <Text variant={TextVariantTypes.INPUT_LABEL} className="mb-3">
                {t('ShoppingList.item.description')}
              </Text>
              <Animated.View
                style={[
                  animatedStyle,
                  {
                    maxHeight: 150,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: '#00000030',
                    paddingLeft: 10,
                    backgroundColor: '#fff',
                    
                    marginBottom: 16,
                  },
                ]}
              >
                <TextInput
                  style={{
                    fontSize: 14,
                    paddingVertical: 8,
                    backgroundColor: 'transparent',
                    width: '100%',
                  }}
                  value={description}
                  onChangeText={(val) => setDescription(val)}
                  placeholder={t('Overview.PostUpdate.descriptionPlaceholder')}
                  placeholderTextColor={'#aeaeae'}
                  multiline
                  ref={descriptionRef}
                  maxLength={400}
                  onFocus={() => (isFocused.value = true)}
                  onBlur={() => (isFocused.value = false)}
                  returnKeyType="next"
                  blurOnSubmit={true}
                  onSubmitEditing={() => {
                    promotionRef.current?.focus()
                  }}
                />
              
              </Animated.View>

              <InputWithLabel
                inputLabel={t('ShoppingList.item.promotion')}
                value={promotion}
                handleValueChange={setPromotion}
                ref={promotionRef}
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />

              <View className="mb-4">
                <TagsSelector disable={!selectedProjectId} />
              </View>
              <View className="h-[200px]" />
            </View>
          </KeyboardAwareScrollView>

          <View className="px-5 absolute w-full bottom-20px">
            {internalServerError && (
              <View className="mb-3">
                <Text variant={TextVariantTypes.ERROR_14}>
                  {t('ShoppingList.post.internalServerError')}
                </Text>
              </View>
            )}
            <Pressable
              onPress={handleAddUpdate}
              disabled={!canAddUpdate}
              style={{
                backgroundColor: canAddUpdate
                  ? Colors.mainAccent
                  : Colors.inactive,
              }}
              className="rounded-20px h-40px w-full bg-mainAccent justify-center items-center"
            >
              {loading ? (
                <Spinner status={'basic'} />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>
                  {t('ShoppingList.add')}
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

export default PostShoppingListItemModal
