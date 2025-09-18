import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { formatDateWithHour } from '@components/Filters/DateRangeSelector'
import GalleryView from '@components/OverviewScreen/GalleryView'
import PDFFileItem from '@components/OverviewScreen/PDFFileItem'
import Divider from '@components/shared/Divider'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import i18n from 'i18next'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { FeedComment } from '@/apollo/queries/overview.schema'
import { ProjectDto, UploadedFileDto } from '@/apollo/shared/model'
import { PhotoSection } from '@/services/renderFeedPhotos'
import { useTruncateName } from '@/services/useTruncateName'

interface CommentProps {
  comment: FeedComment
  project: ProjectDto
}

const notificationParamsToTranslate = [
  'TO_DO',
  'IN_PROGRESS',
  'COMPLETED',
  'PENDING',
  'ON_HOLD',
  'CANCELLED',
  'DEFERRED',
]

const Comment = ({ comment, project }: CommentProps) => {
  const { t } = useTranslation()

  const date = new Date(comment.createdAt)
  const picture = comment.user?.picture || ''

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)

  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [files, setFiles] = useState<UploadedFileDto[]>([])
  const [images, setImages] = useState<UploadedFileDto[]>([])

  useEffect(() => {
    const parsedFiles: UploadedFileDto[] = []
    const parsedImages: UploadedFileDto[] = []

    comment.uploadedFiles.forEach((file) => {
      if (file.fileName?.slice(-3) === 'pdf') {
        parsedFiles.push(file)
      } else {
        parsedImages.push(file)
      }
    })

    setFiles(parsedFiles)
    setImages(parsedImages)
  }, [comment])

  const openGallery = useCallback(
      (index: number) => {
        addFiles(
            images.map((image) => ({
              name: image.fileName,
              uri: image.filePath,
            }))
        )
        setInitialGalleryItemIndex(index)
        setIsGalleryOpen(true)
      },
      [images]
  )

  const closeGallery = useCallback(() => {
    setIsGalleryOpen(false)
    setTimeout(() => {
      clearUploadedFilesStore()
    }, 200)
  }, [clearUploadedFilesStore])

  const commentContentText = useMemo(() => {
    try {
      const infoArray: {
        key: string
        params: Record<string, string | null | undefined>
      }[] = JSON.parse(comment.comment)
      if (infoArray && infoArray.length > 0) {
        const key = infoArray[0].key.split('.')?.[0]
        if (key) {
          let text = t(`${key}.history.info`, { name: comment.user.name })
          infoArray.forEach((item) => {
            const translatedParams = Object.keys(item.params).reduce(
                (acc, key) => {
                  acc[key] = notificationParamsToTranslate.includes(item.params[key])
                      ? t(`NotificationParams.${item.params[key]}`)
                      : item.params[key]
                  return acc
                },
                {} as Record<string, string>
            )
            text += t(item.key, translatedParams)
          })
          return text
        }
      }
      return ''
    } catch (e) {
      return comment.comment
    }
  }, [comment])

  const truncatedName = useTruncateName(comment?.user?.name || 'user', 20)

  return (
      <>
        <View className="mb-4 mt-4 flex-row items-center gap-3">
          <View className="h-24px w-32px items-center justify-center">
            <MemberAvatar
                picture={
                  picture
                      ? picture[4] === ':'
                          ? `${picture?.slice(0, 4)}s${picture?.slice(4)}`
                          : picture
                      : ''
                }
                medium
            />
          </View>
          <Text variant={TextVariantTypes.DEFAULT_14}>
            <Trans
                i18nKey="Overview.Comments.addTitle"
                components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
                values={{
                  name: truncatedName,
                }}
            />
          </Text>

          <View className="h-[1px] flex-1 bg-neutral" />
          <Text variant={TextVariantTypes.NEUTRAL_14}>{formatDateWithHour(date, i18n.language)}</Text>
        </View>

        <View className="flex-row items-center">
          <View className="ml-[12px] h-full w-[2px]" style={{ backgroundColor: project.color }} />

          <View className="ml-2 min-h-[60px] flex-1">
            <Text variant={TextVariantTypes.DEFAULT_14}>{commentContentText}</Text>

            {!!images.length && (
                <View className="my-2">
                  <PhotoSection openGallery={openGallery} files={images} isComment />
                </View>
            )}

            {!!files.length && (
                <>
                  <Divider className="my-3" />

                  {files.map((file) => (
                      <PDFFileItem key={file.filePath} file={file} />
                  ))}
                </>
            )}
          </View>
        </View>

        {isGalleryOpen && (
            <GalleryView
                isOpen={isGalleryOpen}
                closeGallery={closeGallery}
                initialIndex={initialGalleryItemIndex}
            />
        )}
      </>
  )
}

export default Comment
