import { useMutation } from '@apollo/client'
import HeaderNav from '@components/shared/HeaderNav'
import InputWithLabel from '@components/shared/InputWithLabel'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import { useRouter } from 'expo-router'
import React, { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Modal, Pressable, SafeAreaView, ScrollView, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { INVITE_TO_PROJECT } from '@/apollo/queries/invitation.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'

interface PostProjectShareModalProps {
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  selectedProjectId: string
  projects: ProjectDTO[]
  onDone: () => void
}

const isValidEmail = (input: string): boolean => {
  const urlRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return urlRegex.test(input)
}

const PostInvitationModal = ({
  isOpen,
  setIsOpen,
  selectedProjectId,
  projects,
  onDone,
}: PostProjectShareModalProps) => {
  const { t } = useTranslation()
  const router = useRouter()
  const [inviteToProject, { loading }] = useMutation(INVITE_TO_PROJECT)

  const [internalServerError, setInternalServerError] = useState(false)
  const [email, setEmail] = useState('')
  const [wrongEmailFormat, setWrongEmailFormat] = useState(false)

  const closeModal = useCallback(() => {
    setEmail('')
    setIsOpen(false)
  }, [])

  useEffect(() => {
    if (email) {
      if (isValidEmail(email)) {
        setWrongEmailFormat(false)
      } else {
        setWrongEmailFormat(true)
      }
    }
  }, [email])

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
    inviteToProject({
      variables: {
        projectId,
        email,
      },
    })
      .then(() => {
        Toast.show({
          type: 'success',
          text1: t('Invitation.post.success'),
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
          text1: t('Invitation.post.error'),
          position: 'bottom',
        })
      })
  }

  return (
    <Modal animationType="slide" transparent visible={isOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
          <ScrollView
            className="scrollbar-hide flex-1  backdrop-blur-sm "
        contentContainerStyle={{
          flexGrow: 1,
          width: '100%',
          alignItems: 'center',
        }}>
        <View className="h-auto w-full rounded-[8px] border border-inactive bg-mainBg px-3 lg:w-[600px]">
          <HeaderNav label={t('Invitation.post.title')} closeCallback={closeModal} />

          <InputWithLabel
            inputLabel={t('Invitation.item.header.email')}
            value={email}
            handleValueChange={setEmail}
            returnKeyType="next"
          />
          {wrongEmailFormat && (
            <View className="bt-1 w-full pb-5">
              <Text variant={TextVariantTypes.ERROR_14}>
                {t('Invitation.post.wrongEmailFormat')}
              </Text>
            </View>
          )}
          <View className="w-full pb-5">
            {internalServerError && (
              <View className="mb-3">
                <Text variant={TextVariantTypes.ERROR_14}>
                  {t('Invitation.post.internalServerError')}
                </Text>
              </View>
            )}
            <Pressable
              onPress={handleAddUpdate}
              disabled={!(email.length > 0 && !wrongEmailFormat)}
              className="h-40px w-full w-full items-center justify-center rounded-[8px] bg-mainAccent mt-4">
              {loading ? (
                <Spinner status="basic" />
              ) : (
                <Text variant={TextVariantTypes.WHITE_17}>{t('Invitation.add')}</Text>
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

export default PostInvitationModal
