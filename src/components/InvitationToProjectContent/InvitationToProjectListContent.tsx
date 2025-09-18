import { useLazyQuery, useQuery } from '@apollo/client'
import AddProjectIcon from '@assets/icons/add_project.svg'
import ScrollUpIcon from '@assets/icons/scrollUp.svg'
import InvitationToProjectItem from '@components/InvitationToProjectContent/InvitationToProjectItem'
import PostInvitationModal from '@components/InvitationToProjectContent/PostInvitationModal'
import PostShoppingListItemModal from '@components/ShoppingListContent/PostShoppingListItemModal'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { router, useLocalSearchParams } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  View,
  StyleSheet,
  Platform,
} from 'react-native'
import Animated from 'react-native-reanimated'
import Toast from 'react-native-toast-message'

import {
  GET_INVITATIONS_TO_PROJECT,
  GetInvitationsToProjectDetailsResponse,
  InvitationToProjectDTO,
} from '@/apollo/queries/invitation.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'

interface JournalContentProps {
  projects: ProjectDTO[]
}

const InvitationToProjectListContent = ({ projects }: JournalContentProps) => {
  const { t } = useTranslation()
  const { id } = useLocalSearchParams<{ id?: string }>()
  const [loadingMore, setLoadingMore] = useState(false)
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    id ? id : projects.length ? projects[0].id : ''
  )
  const initialRender = useRef(true)

  const [refreshing, setRefreshing] = useState(false)

  const [showScrollToTop, setShowScrollToTop] = useState(false)
  const flatListRef = useRef<FlatList>(null)

  const handleScroll = (event: any) => {
    const currentOffset = event.nativeEvent.contentOffset.y
    setShowScrollToTop(currentOffset > 100) // Show button after scrolling down 100px
  }

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 })
  }

  useEffect(() => {
    if (id) {
      setSelectedProjectId(id)
    }
  }, [id])

  const [executeQuery, { data, loading: shareLoading, error }] =
    useLazyQuery<GetInvitationsToProjectDetailsResponse>(GET_INVITATIONS_TO_PROJECT, {
      variables: {
        projectId: selectedProjectId,
      },
      fetchPolicy: 'network-only',
    })

  const onRefresh = () => {
    console.log('on refreshing')
    setRefreshing(true)
    executeQuery({
      variables: {
        projectId: selectedProjectId,
      },
    }).then(() => setRefreshing(false))
  }

  useEffect(() => {
    if (error) {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: t('ShoppingList.errorTitle'),
        text2: t('ShoppingList.errorDescTitle'),
        position: 'bottom',
      })
    }
  }, [error])

  useEffect(() => {
    onRefresh()
  }, [selectedProjectId])

  const [isPostUpdateModalShow, setIsPostUpdateModalShow] = useState(false)
  const [isImageLoading, setIsImageLoading] = useState(true)

  const onAddAction = () => {
    setIsPostUpdateModalShow(true)
  }

  const Header = useMemo(
    () => (
      <View className="mt-5 w-full flex-col items-start justify-between">
        <View className="flex-co flex w-full ">
          <View className="flex w-full flex-row items-start gap-2">
            <Pressable
              onPress={onAddAction}
              className="mt-[5px] hidden h-[40px] w-full flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 lg:flex xl:m-0 xl:w-auto">
              <Text variant={TextVariantTypes.WHITE_17}>{t('Invitation.add')}</Text>
              <AddProjectIcon />
            </Pressable>
          </View>
          <View className="mt-4 hidden  h-[38px] w-full flex-row rounded-tl-10px rounded-tr-10px border-l border-r border-t border-[#DCDCDC] bg-[#EAEAEA] lg:flex">
            <View className="flex w-[150px] items-center justify-center border-r border-[#DCDCDC] lg:w-[25%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Invitation.item.header.id')}</Text>
            </View>
            <View className="flex w-[150px] items-center justify-center  border-r border-[#DCDCDC] lg:w-[20%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>{t('Invitation.item.header.email')}</Text>
            </View>
            <View className="flex w-[150px] items-center justify-center border-r border-[#DCDCDC] lg:w-[15%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('Invitation.item.header.created')}
              </Text>
            </View>
            <View className="flex w-[100px] items-center justify-center border-r border-[#DCDCDC] lg:w-[15%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('Invitation.item.header.status')}
              </Text>
            </View>
            <View className="flex w-[250px] items-center justify-center border-[#DCDCDC] lg:w-[25%]">
              <Text variant={TextVariantTypes.DEFAULT_12}>
                {t('Invitation.item.header.acceptedBy')}
              </Text>
            </View>
          </View>
        </View>
      </View>
    ),
    []
  )
  return (
    <Animated.View className="flex-1 w-full">
      {shareLoading ? (
        <View className="flex-1 w-full items-center justify-center">
          <Spinner size="large" status="basic" />
        </View>
      ) : (
        <View className="flex-1 w-full">
          <FlatList<InvitationToProjectDTO>
            ref={flatListRef}
            onScroll={handleScroll}
            data={data?.getMyInvitationsToProject || []}
            keyExtractor={(item) => item.id}
            onEndReachedThreshold={0}
            contentContainerStyle={{ paddingBottom: 150 }}
            ListHeaderComponent={Header}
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
                  <Text className="w-full text-center" variant={TextVariantTypes.NEUTRAL_18}>
                    {t('Invitation.empty')}
                  </Text>
                </View>
              </View>
            }
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListFooterComponent={() => (loadingMore ? <ActivityIndicator size="large" /> : null)}
            renderItem={({ item, index }) => (
              <InvitationToProjectItem key={item.id} lp={index + 1} {...item} refetch={onRefresh} />
            )}
          />
          {showScrollToTop && (
            <Pressable style={styles.scrollToTopButton} onPress={scrollToTop}>
              <ScrollUpIcon />
            </Pressable>
          )}
          <Pressable
            onPress={onAddAction}
            className="absolute bottom-[24px] left-[64px] h-[40px] w-auto flex-row items-center justify-center gap-1 self-end rounded-[8px] bg-mainAccent px-2 lg:hidden xl:m-0 ">
            <Text variant={TextVariantTypes.WHITE_17}>{t('Share.add')}</Text>
            <AddProjectIcon />
          </Pressable>
        </View>
      )}

      <PostInvitationModal
        isOpen={isPostUpdateModalShow}
        setIsOpen={setIsPostUpdateModalShow}
        selectedProjectId={selectedProjectId}
        projects={projects}
        onDone={onRefresh}
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  scrollToTopButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
})

export default InvitationToProjectListContent
