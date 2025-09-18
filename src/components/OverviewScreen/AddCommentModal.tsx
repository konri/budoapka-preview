import { useMutation } from '@apollo/client'
import CloseIcon from '@assets/icons/closeIcon.svg'
import Button from '@components/Button/Button'
import { FeedType } from '@components/OverviewScreen/Feed'
import FilePicker from '@components/OverviewScreen/FilePicker'
import Divider from '@components/shared/Divider'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, SafeAreaView, ScrollView, TextInput, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

import { CREATE_CLIENT_REQUEST_COMMENT } from '@/apollo/queries/clientRequest.schema'
import { CREATE_EXPENSE_COMMENT } from '@/apollo/queries/expense.schema'
import { CREATE_FEED_COMMENT, CREATE_TASK_COMMENT } from '@/apollo/queries/overview.schema'
import { CREATE_REVIEW_COMMENT } from '@/apollo/queries/reviews.schema'
import { CREATE_SHOPPING_ITEM_COMMENT } from '@/apollo/queries/shoppingList.schema'

interface AddCommentModalProps {
  isOpen: boolean
  setIsModalOpen: (isOpen: boolean) => void
  setIsCameraOpen: (isOpen: boolean) => void
  type: FeedType
  project: string
  feedTitle: string
  id: string
  refetchFeeds: () => void
  onAddComment?: (comment: any) => void
  scrollingRef?: React.RefObject<ScrollView>
  commentText: string
  setCommentText: (text: string) => void
}

const AddCommentEdit = ({
                           setIsModalOpen,
                           scrollingRef,
                           setIsCameraOpen,
                           type,
                           id,
                           refetchFeeds,
                           onAddComment,
                           commentText,
                           setCommentText,
                         }: AddCommentModalProps) => {
  const { t } = useTranslation()
  const targetViewRef = useRef<View>(null)

  const isFocused = useSharedValue(false)

  const animatedStyle = useAnimatedStyle(() => {
    return {
      minHeight: withTiming(isFocused.value ? 100 : 40, { duration: 300 }),
    }
  })
  const inputRef = useRef<TextInput>(null)

  useEffect(() => {
    if (inputRef) {
      inputRef.current?.focus()
    }
    if (targetViewRef?.current && scrollingRef?.current) {
      setTimeout(() => {
        targetViewRef.current.measure((x, y, width, height, pageX, pageY) => {
          scrollingRef.current?.scrollTo({
            y: pageY,
            animated: true,
          })
        })
      }, 500)
    }
  }, [])

  const [createFeedComment, { loading }] = useMutation(
      type === FeedType.OVERVIEW_UPDATED
          ? CREATE_FEED_COMMENT
          : type === FeedType.REVIEW
              ? CREATE_REVIEW_COMMENT
              : type === FeedType.SHOPPING_ITEM
                  ? CREATE_SHOPPING_ITEM_COMMENT
                  : type === FeedType.CLIENT_REQUEST
                      ? CREATE_CLIENT_REQUEST_COMMENT
                      : type === FeedType.EXPENSE
                          ? CREATE_EXPENSE_COMMENT
                          : CREATE_TASK_COMMENT
  )
  const uploadedFilesWithIds = useUploadFilesStore((state) => state.selectedFiles)
  const uploadedFiles = useUploadFilesStore((state) => state.selectedFiles)
      .filter((file) => !!file.id)
      .map((file) => file.id)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)
  const clearUploadedFiles = useUploadFilesStore((state) => state.clearStore)



  const canAddComment = useMemo(
      () => !!commentText && uploadedFilesWithIds.length === uploadedFiles.length,
      [commentText, uploadedFilesWithIds, uploadedFiles]
  )

  const close = useCallback(() => {
    setCommentText('')
    clearUploadedFiles()
    setIsModalOpen(false)
  }, [])

  const handleAddComment = () => {
    createFeedComment({
      variables: {
        id,
        comment: commentText,
        uploadedFiles,
      },
    })
        .then((res) => {
          if (onAddComment) {
            const comment = res.data.createFeedComment ||
                res.data.createShopingItemComment ||
                res.data.createReviewComment
            onAddComment(comment)
          }
          refetchFeeds()
          setIsModalOpen(false)
          clearUploadedFilesStore()
          setCommentText('')
        })
        .catch((err) => console.log(JSON.stringify(err, null, 2)))
  }

  return (
      <View style={{ flex: 1, width: '100%', paddingVertical: 16, justifyContent: 'space-between' }} ref={targetViewRef}>
        <View>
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
                  borderColor: '#E5E5E5',
                },
              ]}>
          <TextInput
              ref={inputRef}
              style={{
                fontSize: 16,
                paddingVertical: 8,
                paddingHorizontal: 4,
                backgroundColor: 'transparent',
                width: '100%',
                minHeight: 40,
                textAlignVertical: 'top',
              }}
              placeholder={t('Overview.Comments.writeComment')}
              placeholderTextColor={Colors.inactive}
              multiline
              value={commentText}
              onChangeText={(val) => setCommentText(val)}
              
              onFocus={() => (isFocused.value = true)}
              onBlur={() => (isFocused.value = false)}
              returnKeyType="done"
              blurOnSubmit={false}
              enablesReturnKeyAutomatically={true}
              onSubmitEditing={() => {
                if (Platform.OS === 'ios') {
                  Keyboard.dismiss()
                }
              }}
          />
          </Animated.View>

          <FilePicker setIsOpen={setIsCameraOpen} />
        </View>

        <View className="w-full flex-row justify-between">
          <View className="w-[48%]">
            <Pressable
                onPress={close}
                className="h-40px w-full items-center justify-center rounded-[8px] bg-brown">
              <Text variant={TextVariantTypes.WHITE_17}>{t('Overview.Comments.cancel')}</Text>
            </Pressable>
          </View>
          <View className="w-[48%]">
            <Pressable
                onPress={handleAddComment}
                disabled={!canAddComment}
                style={{
                  backgroundColor: canAddComment ? Colors.mainAccent : Colors.inactive,
                }}
                className="h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
              {loading ? (
                  <Spinner status="basic" />
              ) : (
                  <Text variant={TextVariantTypes.WHITE_17}>{t('Overview.Comments.addComment')}</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
  )
}

export default AddCommentEdit
