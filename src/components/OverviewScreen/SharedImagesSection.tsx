import { useLazyQuery } from '@apollo/client'
import GalleryView from '@components/OverviewScreen/GalleryView'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useUploadFilesStore } from '@store/uploadFiles'
import { Spinner } from '@ui-kitten/components'
import React, { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ActivityIndicator, FlatList, Image, RefreshControl, View } from 'react-native'
import Toast from 'react-native-toast-message'

import {
  GET_ALL_FILES_PER_PROJECT,
  GetUploadedFilesByProjectResponse,
} from '@/apollo/queries/journal.schema'
import { UploadedFileDto } from '@/apollo/shared/model'
import { FileItem, FileWrapper } from '@/services/renderFeedPhotos'
import { isNotificationToScreen } from "@/services/notification";
import { Screens } from "@config/model/screens";
import { useNotificationContext } from "@components/Notifications/NotificationProvider";
import { isMobile } from "@/services/mobile.service";

interface SharedImagesSectionProps {
  projectId: string
}

export const SharedImagesSection = ({ projectId }: SharedImagesSectionProps) => {
  const { t } = useTranslation()
  const [images, setImages] = useState<UploadedFileDto[]>([])
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [initialGalleryItemIndex, setInitialGalleryItemIndex] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)
  const { notificationType, notificationId } = useNotificationContext()

  const [executeQuery, { data, loading: journalLoading, error, refetch }] =
    useLazyQuery<GetUploadedFilesByProjectResponse>(GET_ALL_FILES_PER_PROJECT, {
      fetchPolicy: 'network-only', // Always fetch fresh data from the backend
      nextFetchPolicy: 'network-only', // Ensure subsequent queries also fetch fresh data
      onCompleted: (data) => {
        setImages(data?.getUploadedFilesByProject?.items || [])
      },
    })

  const addFiles = useUploadFilesStore((state) => state.addFiles)
  const clearUploadedFilesStore = useUploadFilesStore((state) => state.clearStore)

  const openGallery = useCallback((index: number) => {
    addFiles(
      images?.map((file) => ({
        name: file.fileName,
        uri: file.filePath,
      })) || []
    )
    setInitialGalleryItemIndex(index)
    setIsGalleryOpen(true)
  }, [images])

  const closeGallery = useCallback(() => {
    setIsGalleryOpen(false)
    setTimeout(() => {
      clearUploadedFilesStore()
    }, 200)
  }, [])

  useEffect(() => {
    setImages(data?.getUploadedFilesByProject?.items || [])
  }, [data])

  useEffect(() => {
    executeQuery({
      variables: {
        projectId,
        skip: 0,
      },
    })
  }, [projectId, executeQuery])

  const onRefresh = useCallback(() => {
    console.log('onRefresh')
    setRefreshing(true)
    executeQuery({
      variables: {
        projectId,
        skip: 0,
      },
    }).then((x) => {
      setImages(x?.data?.getUploadedFilesByProject.items || [])
      setRefreshing(false)
    })
  }, [projectId])

  useEffect(() => {
    if (
      notificationId &&
      notificationType &&
      isNotificationToScreen(Screens.JOURNAL, notificationType)
    ) {
      onRefresh()
    }
  }, [notificationType, notificationId])

  const fetchMoreData = async () => {
    console.log('fetchMoreData')
    if (
      data?.getUploadedFilesByProject.items.length &&
      !loadingMore &&
      data?.getUploadedFilesByProject.items.length < data.getUploadedFilesByProject.total
    ) {
      setLoadingMore(true)

      await executeQuery({
        variables: {
          projectId,
          skip: data.getUploadedFilesByProject.items.length,
        },
      })

      setLoadingMore(false)
    }
  }

  useEffect(() => {
    if (error) {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: t('Journal.errorTitle'),
        text2: t('Journal.errorDescTitle'),
        position: 'bottom',
      })
    }
  }, [error])

  return (
    <>
      <View className="flex h-[400px] w-full flex-col rounded-10px bg-neutral p-4">
        <Text variant={TextVariantTypes.BOLD_16}>{t('SharedImages.title')}</Text>
        <FlatList<UploadedFileDto>
          numColumns={isMobile ? 4: 3}
          data={images}
          keyExtractor={(item) => item.id} // Ensure unique keys for items
          onEndReached={fetchMoreData}
          contentContainerStyle={{ paddingBottom: 50 }}
          ListEmptyComponent={
            <View>
              <View className="h-[300px] items-center justify-center">
                {isImageLoading && <Spinner size="large" status="warning" />}
                <Image
                  source={require('@assets/img/noContent.webp')}
                  style={{
                    resizeMode: 'contain',
                    maxWidth: 200,
                    maxHeight: 200,
                  }}
                  onLoad={() => setIsImageLoading(false)}
                />
                <Text className="w-full text-center" variant={TextVariantTypes.BOLD_16}>
                  {t('SharedImages.empty')}
                </Text>
              </View>
            </View>
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
          renderItem={({ item, index }) => (
            <View className="mb-2 mr-2 h-[80px] w-[80px] xl:h-[110px] xl:w-[110px]">
              <FileWrapper index={index} openGallery={openGallery}>
                <FileItem src={item.filePreview || item.filePath} name={item.fileName} />
              </FileWrapper>
            </View>
          )}
        />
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
