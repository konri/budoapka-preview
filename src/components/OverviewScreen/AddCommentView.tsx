import SendIcon from '@assets/icons/send.svg'
import AddCommentEdit from '@components/OverviewScreen/AddCommentModal'
import { FeedType } from '@components/OverviewScreen/Feed'
import InputWithLabel from '@components/shared/InputWithLabel'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, ScrollView, View } from 'react-native'

interface AddCommentViewProps {
  type: FeedType
  project: string
  feedTitle: string
  feedId: string
  refetchFeeds: () => void
  onAddComment?: (comment: any) => void
  scrollingRef?: React.RefObject<ScrollView>
  addComments?: boolean
  setIsCameraOpen: (isOpen: boolean) => void
  commentText: string
  setCommentText: (text: string) => void
  isAddCommentModalOpen: boolean
  setIsAddCommentModalOpen: (isOpen: boolean) => void
}

const AddCommentView = ({
  type,
  project,
  feedTitle,
  feedId,
  refetchFeeds,
  setIsCameraOpen,
  scrollingRef,
  onAddComment,
  addComments = true,
  commentText,
  setCommentText,
  isAddCommentModalOpen,
  setIsAddCommentModalOpen
}: AddCommentViewProps) => {
  const { t } = useTranslation()

  if (isAddCommentModalOpen) {
    return (
      <AddCommentEdit
        type={type}
        isOpen={isAddCommentModalOpen}
        setIsModalOpen={setIsAddCommentModalOpen}
        setIsCameraOpen={setIsCameraOpen}
        project={project}
        feedTitle={feedTitle}
        scrollingRef={scrollingRef}
        id={feedId}
        refetchFeeds={refetchFeeds}
        onAddComment={onAddComment}
        commentText={commentText}
        setCommentText={setCommentText}
      />
    )
  }

  if (!addComments) {
    return <></>
  }

  return (
    <Pressable
      className="mt-1 w-full flex-row items-center lg:relative gap-3"
      onPress={() => setIsAddCommentModalOpen(true)}>
      <View className="h-48px w-90%">
        <InputWithLabel
          value=""
          disabled
          placeholder={t('Overview.Comments.writeComment')}
          handleValueChange={() => {}}
        />
      </View>
      <SendIcon />
    </Pressable>
  )
}

export default AddCommentView
