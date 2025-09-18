import React, { useCallback, useMemo, useState } from 'react'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import InputWithLabel from '@components/shared/InputWithLabel'
import { Pressable, View } from 'react-native'
import QRIcon from '@assets/icons/QRIcon.svg'
import Colors from '@constants/colors'
import PlusIcon from '@assets/icons/plusIcon.svg'
import { useTranslation } from 'react-i18next'
import { UserRole } from '@config/model/userRole'
import UserDetails from '@components/Members/UserDetails'
import { useUserStore } from '@store/user'
import { useQuery } from '@apollo/client'
import {
  GET_USER_BY_ID,
  GetUserByIdQueryResponse,
} from '@/apollo/queries/members.schema'
import { Spinner } from '@ui-kitten/components'
import { useAppStore } from '@store/app'
import { UserDto } from '@/apollo/shared/model'
import QRScanner from '@components/Members/QRScanner'

interface AddMemberProps {
  role: UserRole
  addMember: (id: string, name: string, user?: UserDto) => void
  addedMembers: string[]
  isAddButtonLoading?: boolean
  setIsModalOpen?: (isOpen: boolean) => void
  closeMainModal?: boolean
}

const AddMember = ({
  role,
  addedMembers,
  addMember,
  isAddButtonLoading,
  setIsModalOpen,
    closeMainModal = true
}: AddMemberProps) => {
  const { t } = useTranslation()

  const userId = useUserStore((state) => state.id)
  const setIsQRScannerOpen = useAppStore((state) => state.setIsQRScannerOpen)
  const setAddMemberAccountId = useAppStore(
    (state) => state.setAddMemberAccountId,
  )
  const addMemberAccountId = useAppStore((state) => state.addMemberAccountId)

  const [displayName, setDisplayName] = useState('')

  const { data: res, loading } = useQuery<GetUserByIdQueryResponse>(
    GET_USER_BY_ID,
    { variables: { id: addMemberAccountId } },
  )

  const memberAlreadyInProject = useMemo(
    () => addedMembers.includes(addMemberAccountId),
    [addMemberAccountId],
  )

  const canAddMember = useMemo(() => {
    return role === UserRole.COOPERATOR
      ? displayName && res?.getUserById && !memberAlreadyInProject
      : res?.getUserById && !memberAlreadyInProject
  }, [displayName, res, role, memberAlreadyInProject])

  const getLabel = useCallback(() => {
    if (role === UserRole.CLIENT) {
      return t('Members.addClient')
    }
    if (role === UserRole.OWNER) {
      return t('Members.addCollaborator')
    }
    return t('Members.addMember')
  }, [role])

  const handleQRButton = useCallback(() => {
    if (setIsModalOpen) {
      setIsModalOpen(false)
      setIsQRScannerOpen(true, () => setIsModalOpen(true))
    } else {
      setIsQRScannerOpen(true)
    }
  }, [setIsQRScannerOpen, setIsModalOpen])

  const getAlreadyAddedLabel = useCallback(() => {
    if (role === UserRole.CLIENT) {
      return t('CreateProject.clientAlreadyInProject')
    }
    if (role === UserRole.OWNER) {
      return t('CreateProject.collaboratorAlreadyInProject')
    }
    return t('Members.memberAlreadyAdded')
  }, [role])

  const getMemberNotFoundLabel = useCallback(() => {
    if (role === UserRole.CLIENT) {
      return t('CreateProject.clientNotFound')
    }
    if (role === UserRole.OWNER) {
      return t('CreateProject.ownerNotFound')
    }
    return t('Members.memberNotFound')
  }, [role])

  const handleAddMember = useCallback(() => {
    addMember(addMemberAccountId, displayName, res?.getUserById)
    setAddMemberAccountId('')
    setDisplayName('')
    if (closeMainModal && setIsModalOpen) {
      setIsModalOpen(false)
    }
  }, [addMemberAccountId, displayName, res])

  const getUserDetailsSection = useCallback(() => {
    if (memberAlreadyInProject) {
      return (
        <Text className="py-5" variant={TextVariantTypes.DEFAULT_16}>
          {getAlreadyAddedLabel()}
        </Text>
      )
    }

    if (
      (addMemberAccountId && !res) ||
      (res && role !== res?.getUserById.role) ||
      res?.getUserById.userId === userId
    ) {
      return (
        <Text className="py-5" variant={TextVariantTypes.DEFAULT_16}>
          {getMemberNotFoundLabel()}
        </Text>
      )
    }
    return <UserDetails res={res} loading={loading} role={role} />
  }, [res, loading, role, memberAlreadyInProject, addMemberAccountId])

  return (
    <>
      <View className="">
        <View className="bg-white border border-lightNeutral rounded-24px p-6">
          <View className="mb-2 flex-row justify-between items-center">
            <Text variant={TextVariantTypes.DEFAULT_18}>{getLabel()}</Text>

            <View className="ml-6 flex-1 border-neutral border-0.5 w-full" />
          </View>

          {role === UserRole.COOPERATOR && (
            <InputWithLabel
              inputLabel={t('Members.displayName')}
              value={displayName}
              handleValueChange={setDisplayName}
            />
          )}

          <InputWithLabel
            inputLabel={t('Members.accountID')}
            value={addMemberAccountId}
            handleValueChange={setAddMemberAccountId}
            placeholder={t('Members.enterAccountID')}
          />

          <Pressable
            className="bg-mainAccent h-40px justify-center items-center rounded-[8px] mt-2"
            onPress={handleQRButton}
          >
            <QRIcon width={20} height={20} fill={Colors.white} />
          </Pressable>

          {getUserDetailsSection()}

          <Pressable
            className="bg-mainAccent h-40px justify-center items-center rounded-[8px] flex-row"
            disabled={!canAddMember}
            style={{
              backgroundColor: canAddMember
                ? Colors.mainAccent
                : Colors.inactive,
            }}
            onPress={handleAddMember}
          >
            <PlusIcon width={40} />
            <Text variant={TextVariantTypes.WHITE_17}>
              {isAddButtonLoading ? <Spinner status={'basic'} /> : getLabel()}
            </Text>
          </Pressable>
        </View>
      </View>

    </>
  )
}

export default AddMember
