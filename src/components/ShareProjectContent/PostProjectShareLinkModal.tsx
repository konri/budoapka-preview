import { useMutation } from '@apollo/client'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import ProjectsDropdown from '@components/shared/ProjectsDropdown'
import Text from '@components/shared/Text'
import Colors from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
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
import Toast from 'react-native-toast-message'

import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { ADD_SHARE_LINK } from '@/apollo/queries/shareProject.schema'
import { CREATE_SHOPPING_ITEM } from '@/apollo/queries/shoppingList.schema'

interface PostProjectShareModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const isValidUrlString = (input: string): boolean => {
  const urlRegex = /^[a-z0-9\-._~]+$/ // Regex for valid URL characters
  return urlRegex.test(input)
}

const PostProjectShareModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId,
  projects,
  onDone,
}: PostProjectShareModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [createShare, { loading }] = useMutation(ADD_SHARE_LINK)

  const [internalServerError, setInternalServerError] = useState(false)
  const [name, setName] = useState('')
  const [wrongFriendlyName, setWrongFriendlyName] = useState(false)

  const closeModal = useCallback(() => {
    setName('')
    setIsOpen(false)
  }, [])

  useEffect(() => {
    if (name) {
      if (isValidUrlString(name)) {
        setWrongFriendlyName(false)
      } else {
        setWrongFriendlyName(true)
      }
    }
  }, [name])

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
    createShare({
      variables: {
        projectId,
        friendlyName: name,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Share.post.success'),
          position: 'bottom',
        })
        closeModal()
        onDone()
      })
      .catch((e) => {
        setInternalServerError(true)
        console.error('Error creating review:', e)
        Toast.show({
          type: 'error',
          text1: t('Share.post.error'),
          position: 'bottom',
        })
      })
  }

  return (
    <Modal animationType="slide" transparent visible={isOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}>
        <View className="w-full px-2 rounded-[8px] border border-inactive bg-mainBg lg:w-[600px]">
          <HeaderNav label={t('Share.post.title')} closeCallback={closeModal} />

          <InputWithLabel
            inputLabel={t('Share.item.header.friendlyName')}
            value={name}
            handleValueChange={setName}
            returnKeyType="next"
          />
          {wrongFriendlyName && (
            <View className="bt-1 w-full pb-5">
              <Text variant={TextVariantTypes.ERROR_14}>{t('Share.wrongFriendlyName')}</Text>
            </View>
          )}
          <View className="w-full pb-5">
            {internalServerError && (
              <View className="mb-3">
                <Text variant={TextVariantTypes.ERROR_14}>
                  {t('Share.post.internalServerError')}
                </Text>
              </View>
            )}
            <Pressable
              onPress={handleAddUpdate}
              className="h-40px w-full w-full items-center justify-center rounded-[8px] bg-mainAccent mt-4">
              {loading ? (
                <Spinner status="basic" />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>{t('Share.add')}</Text>
              )}
            </Pressable>
          </View>
          </View>
        </ScrollView>
      </SafeAreaView>
      </View>
    </Modal>
  )
}

export default PostProjectShareModal
