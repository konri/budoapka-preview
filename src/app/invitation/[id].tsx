import { useMutation, useQuery } from '@apollo/client'
import InvitationNoAccess from '@app/invitation/InvitationNoAccess'
import AddProjectIcon from '@assets/icons/add_project.svg'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import { ProjectStatusBadge } from '@components/ProjectsContent/ProjectStateModal'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { useLocalSearchParams, useRouter } from 'expo-router'
import React, { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Pressable, View, Image, Dimensions } from 'react-native'
import Toast from 'react-native-toast-message'
const { width } = Dimensions.get('window')

import {
  ACCEPT_INVITATION_TO_PROJECT,
  GET_INVITATION_TO_PROJECT_DETAILS,
  GetInviteToProjectDetailsResponse,
} from '@/apollo/queries/invitation.schema'

export const INVITATION_LOCAL_STORAGE_KEY = 'invitationId'

const InvitationPage = () => {
  const { t } = useTranslation()
  const router = useRouter()
  const { id } = useLocalSearchParams()
  const user = useUserStore((state) => state.id)
  const userPicture = useUserStore((state) => state.picture)
  const userName = useUserStore((state) => state.name)
  const [acceptInvitation, { loading }] = useMutation(ACCEPT_INVITATION_TO_PROJECT)


  const goToRegisterPage = () => {
    router.push('/register')
  }

  const handleCancelInvitation = () => {
    // localStorage.removeItem(INVITATION_LOCAL_STORAGE_KEY)
    router.replace('/')
  }

  const handleAcceptInvitation = async () => {
    try {
      await acceptInvitation({
        variables: {
          id,
        },
      })
      Toast.show({
        type: 'success',
        text1: t('Invitation.accepted'),
        position: 'bottom',
      })
      router.replace('/projects?invitationAccepted=true')
      // localStorage.removeItem(INVITATION_LOCAL_STORAGE_KEY)
    } catch (error) {
      console.error('Error accepting invitation:', error)
      Toast.show({
        type: 'error',
        text1: t('Invitation.acceptError'),
        position: 'bottom',
      })
    }
  }
  const {
    data: invitationData,
    loading: invitationDataLoading,
    error,
  } = useQuery<GetInviteToProjectDetailsResponse>(GET_INVITATION_TO_PROJECT_DETAILS, {
    fetchPolicy: 'cache-and-network',
    variables: {
      id,
    },
  })

  useEffect(() => {
    if (error) {
      console.error('Error fetching invitation details:', error)
      Toast.show({
        type: 'error',
        text1: t('Invitation.error'),
        position: 'bottom',
      })
    }
  }, [error])

  const projectDetails = useMemo(() => {
    if (invitationData?.inviteToProjectDetails.project) {
      return (
        <View className="flex w-full flex-col items-center justify-center gap-y-2">
          <View className="flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="w-[150px] text-right lg:w-[200px]">
              {t('Invitation.project.name')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {invitationData?.inviteToProjectDetails.project.name || t('Share.project.unknown')}
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="w-[150px] text-right lg:w-[200px]">
              {t('Invitation.project.address')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {invitationData?.inviteToProjectDetails.project.address || t('Share.project.unknown')}
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="w-[150px] text-right lg:w-[200px]">
              {t('Invitation.project.city')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {invitationData?.inviteToProjectDetails.project.city || t('Share.project.unknown')}
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="w-[150px] text-right lg:w-[200px]">
              {t('Invitation.project.status')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              <ProjectStatusBadge status={invitationData?.inviteToProjectDetails.project.state} />
            </Text>
          </View>
          <View className=" flex flex-row gap-x-2">
            <Text variant={TextVariantTypes.BOLD_16} className="w-[150px] text-right lg:w-[200px]">
              {t('Invitation.project.companyName')}
            </Text>

            <Text variant={TextVariantTypes.DEFAULT_16} className="w-[150px] lg:w-[200px]">
              {invitationData?.inviteToProjectDetails.project?.company?.name ||
                t('Invitation.project.unknown')}
            </Text>
          </View>
        </View>
      )
    }
    return null
  }, [invitationData])

  const invitedBy = useMemo(() => {
    return (
      <View className="my-4 flex w-full flex-col items-center justify-center">
        <Text variant={TextVariantTypes.BOLD_16}>{t('Invitation.invitedBy')}</Text>
        <View className="my-2 flex w-auto flex-row items-center gap-x-2">
          {invitationData?.inviteToProjectDetails.invitedBy?.picture && (
            <MemberAvatar
              medium
              picture={invitationData?.inviteToProjectDetails.invitedBy?.picture}
            />
          )}
          <Text variant={TextVariantTypes.DEFAULT_16}>
            {invitationData?.inviteToProjectDetails.invitedBy?.name ||
              t('Invitation.project.unknown')}
          </Text>
        </View>
      </View>
    )
  }, [invitationData])

  const buttonBottom = useMemo(() => {
    if (user) {
      const userDifferentThanInviter = user !== invitationData?.inviteToProjectDetails.invitedBy?.id
      return (
        <View className="flex flex-col items-center justify-center">
          <Text variant={TextVariantTypes.BOLD_16} className="text-center">
            {t('Invitation.alreadyLoggedIn')}
          </Text>
          <View className="my-2 flex-row items-center gap-x-2">
            {userPicture && <MemberAvatar medium picture={userPicture} />}
            <Text variant={TextVariantTypes.DEFAULT_16}>
              {userName || t('Invitation.project.unknown')}
            </Text>
          </View>
          {userDifferentThanInviter ? (
            <View className="flex flex-row gap-x-3">
              <Pressable
                onPress={handleCancelInvitation}
                className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-brown-800 px-2 xl:m-0 ">
                <Text variant={TextVariantTypes.WHITE_14}>{t('Invitation.cancel')}</Text>
              </Pressable>
              <Pressable
                onPress={handleAcceptInvitation}
                className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 ">
                <Text variant={TextVariantTypes.WHITE_14}>{t('Invitation.acceptInvitation')}</Text>
                <AddProjectIcon />
              </Pressable>
            </View>
            ) : (
            <Text variant={TextVariantTypes.NEUTRAL_12} className="mb-2 text-center">
              {t('Invitation.sameUserAsInvite')}
            </Text>
          )}
        </View>
      )
    }
    return (
      <View className="flex flex-col items-center justify-center">
        <Text variant={TextVariantTypes.BOLD_20} className="text-center">
          {t('Invitation.notLoggedIn')}
        </Text>
        <Pressable
          onPress={goToRegisterPage}
          className="mt-[5px] h-[40px] w-auto flex-row items-center justify-center gap-1 rounded-[8px] bg-mainAccent px-2 xl:m-0 ">
          <Text variant={TextVariantTypes.WHITE_17}>{t('Invitation.register')}</Text>
        </Pressable>
      </View>
    )
  }, [invitationData, loading, handleAcceptInvitation, user, t])

  const content = useMemo(() => {
    if (invitationDataLoading) {
      return (
        <View className="flex-1 w-full flex-1 items-center justify-center">
          <Spinner status="warning" size="giant" />
        </View>
      )
    }
    if (invitationData && invitationData.inviteToProjectDetails.project) {
      return (
        <View className="w-full justify-center items-center">
          <Text variant={TextVariantTypes.BOLD_20} className="mb-4 text-center">
            {t('Invitation.project.invite')}
          </Text>

          <Image
            source={require('@assets/img/invitationDetails.png')}
            style={{
              resizeMode: 'contain',
              width,
              maxWidth: 600,
              maxHeight: 350,
            }}
          />

          {projectDetails}
          {invitedBy}
          {buttonBottom}
        </View>
      )
    }
    return <InvitationNoAccess />
  }, [invitationData, invitationDataLoading, projectDetails, id])

  return <View className="flex-1 w-full px-2">{content}</View>
}

export default InvitationPage
