import React, { useEffect, useState } from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Pressable, ScrollView, View } from 'react-native'
import { FeedComment } from '@/apollo/queries/overview.schema'
import { useTranslation } from 'react-i18next'
import AddCommentView from '@components/OverviewScreen/AddCommentView'
import Comment from '@components/OverviewScreen/Comment'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import BackArrow from '@assets/icons/backArrow.svg'
import Colors from '@constants/colors'
import { FeedType } from '@components/OverviewScreen/Feed'
import { ProjectDto } from "@/apollo/shared/model";

interface CommentsViewProps {
  type: FeedType
  comments: FeedComment[]
  project: ProjectDto
  feedTitle: string
  feedId: string
  refetchFeeds: () => void
  onAddComment?: (comment: FeedComment) => void
  addComments?: boolean
  scrollingRef?: React.RefObject<ScrollView>
  setIsCameraOpen: (isOpen: boolean) => void
  commentText: string
  setCommentText: (text: string) => void
  isAddCommentModalOpen: boolean
  setIsAddCommentModalOpen: (isOpen: boolean) => void
}

const CommentsView = ({
                        type,
                        comments,
                        project,
                        feedTitle,
                        feedId,
                        refetchFeeds,
                        addComments = true,
                        scrollingRef,
                        onAddComment,
                        setIsCameraOpen,
                        commentText,
                        setCommentText,
                        isAddCommentModalOpen,
                        setIsAddCommentModalOpen
                      }: CommentsViewProps) => {
  const { t } = useTranslation()
  const [isRestCommentsOpen, setIsRestCommentsOpen] = useState(false)
  const rotation = useSharedValue(270)

  const rotationStyle = useAnimatedStyle(() => ({
    transform: [
      {
        rotate: `${rotation.value}deg`,
      },
    ],
  }))

  useEffect(() => {
    if (isRestCommentsOpen) {
      rotation.value = withTiming(90)
    } else {
      rotation.value = withTiming(270)
    }
  }, [isRestCommentsOpen])
  return (
      <>
        <View className="flex-row justify-center items-center my-3">
          <Text variant={TextVariantTypes.DEFAULT_18}>
            {t('Overview.comments')}
          </Text>
          <View className="border-inactive flex-1 border-0.5 h-0 mx-5" />
          <Text variant={TextVariantTypes.NEUTRAL_16}>{comments.length}</Text>
        </View>

        {!comments.length ? (
            <Text
                className="my-1"
                variant={TextVariantTypes.NEUTRAL_16}
            >
              {t('Overview.Comments.noComments')}
            </Text>
        ) : (
            <View>
              {comments?.slice(0, 2).map((comment) => (
                  <Comment key={comment.id} comment={comment} project={project} />
              ))}
              {isRestCommentsOpen &&
                  comments
                      ?.slice(2)
                      .map((comment) => <Comment key={comment.id} comment={comment} project={project} />)}

              {comments.length > 2 && (
                  <Pressable
                      className="mt-2 mb-2 px-4 w-full flex-row justify-center items-center rounded-[8px] h-40px border border-lightNeutral bg-white"
                      onPress={() => setIsRestCommentsOpen(!isRestCommentsOpen)}
                  >
                    <Animated.View style={rotationStyle}>
                      <BackArrow fill={Colors.mainAccent} width={16} height={15} />
                    </Animated.View>
                  </Pressable>
              )}
            </View>
        )}

        <AddCommentView
            type={type}
            addComments={addComments}
            project={project}
            feedTitle={feedTitle}
            feedId={feedId}
            refetchFeeds={refetchFeeds}
            onAddComment={onAddComment}
            setIsCameraOpen={setIsCameraOpen}
            scrollingRef={scrollingRef}
            commentText={commentText}
            setCommentText={setCommentText}
            isAddCommentModalOpen={isAddCommentModalOpen}
            setIsAddCommentModalOpen={setIsAddCommentModalOpen}
        />
      </>
  )
}

export default CommentsView
