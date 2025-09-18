import { useQuery } from '@apollo/client'
import CloseIcon from '@assets/icons/closeIcon.svg'
import SmallCheckIcon from '@assets/icons/smallCheckIcon.svg'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import Checkbox from '@components/shared/Checkbox'
import Divider from '@components/shared/Divider'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { avatarColorPalette } from '@constants/colors'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  View
} from "react-native";
import { useTranslation } from 'react-i18next'
import Toast from 'react-native-toast-message'

import {
  GET_ALL_MEMBERS_BY_PROJECT,
  GetAllMembersByProjectResponse,
} from '@/apollo/queries/tasks.schema'
import { UserDto } from '@/apollo/shared/model'

import { Spinner } from '@ui-kitten/components'
import { useUserStore } from '@store/user'

interface AssigneePickerModalProps {
  isModalOpen: boolean
  setIsModalOpen: (isOpen: boolean) => void
  projectId: string
  multiSelection?: boolean
  noSelectionItem?: boolean
  setAssignee: (user: UserDto | UserDto[] | undefined) => void
  assigneeIdSelected: string | string[] | undefined
  onlyUserType?: UserRole
}

interface AssigneeItemProps {
  user?: UserDto | { id: undefined; userId?: undefined }
  isSelected: boolean
}

const AssigneeItem = ({ user, isSelected }: AssigneeItemProps) => {
  const { t } = useTranslation()
  if (user?.id) {
    return (
        <View className="flex-row items-center justify-between py-4">
          {user?.picture && <MemberAvatar picture={user?.picture} />}
          <View className="w-60% flex-col">
            <Text variant={TextVariantTypes.DEFAULT_18}>{user?.name}</Text>
            <Text variant={TextVariantTypes.NEUTRAL_14}>{user?.email}</Text>
          </View>
          <Checkbox isSelected={isSelected} />
        </View>
    )
  }
  return (
      <View className="flex-row items-center justify-between py-4">
        <Text variant={TextVariantTypes.DEFAULT_18}>{t('Tasks.assignee.unassign')}</Text>
        <Checkbox isSelected={isSelected} />
      </View>
  )
}

const AssigneePickerModal = ({
                               isModalOpen,
                               setIsModalOpen,
                               assigneeIdSelected,
                               setAssignee,
                               multiSelection,
                               noSelectionItem = true,
                               projectId,
                               onlyUserType,
                             }: AssigneePickerModalProps) => {
  const { t } = useTranslation()
  const userId = useUserStore((state) => state.id)
  const [refreshing, setRefreshing] = useState(false)

  const { data, loading, error, refetch } = useQuery<GetAllMembersByProjectResponse>(
      GET_ALL_MEMBERS_BY_PROJECT,
      {
        fetchPolicy: 'cache-first',
        variables: {
          projectId,
        },
      }
  )

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetch().then(() => {
      setRefreshing(false)
    })
  }, [])

  const [selectedAssigneeId, setSelectedAssigneeId] = useState<(string | undefined)[]>(
      assigneeIdSelected
          ? multiSelection
              ? (assigneeIdSelected as string[])
              : [assigneeIdSelected as string]
          : []
  )

  const members = useMemo(() => {
    if (data && (data?.getAllMembersOfProject?.length || 0) > 0 && data.getAllMembersOfProject) {
      const arrayToSort = [...data.getAllMembersOfProject].filter((usr) =>
          onlyUserType ? usr.role === onlyUserType : true
      )
      const sorted = arrayToSort.sort((userA, userB) => {
        if (userA.id === userId) {
          return -1
        }
        if (userB.id === userId) {
          return 1
        }
        return userA.name.localeCompare(userB.name)
      })
      if (sorted) {
        if (noSelectionItem) {
          return [{ id: undefined }, ...sorted]
        }
        return sorted
      }
      if (noSelectionItem) {
        return [{ id: undefined }]
      }
      return []
    }

    return [{ id: undefined }]
  }, [userId, data])

  useEffect(() => {
    setSelectedAssigneeId(
        assigneeIdSelected
            ? multiSelection
                ? (assigneeIdSelected as string[])
                : [assigneeIdSelected as string]
            : []
    )
  }, [assigneeIdSelected])

  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: t('Projects.errorTitle'),
        position: 'bottom',
      })
    }
    console.error(JSON.stringify(error))
  }, [error])

  const handleSelectColor = useCallback(() => {
    if (multiSelection) {
      const result = data?.getAllMembersOfProject.filter((usr: UserDto) =>
          (selectedAssigneeId as string[]).includes(usr?.id)
      )
      if (selectedAssigneeId.includes(undefined)) {
        // @ts-expect-error
        setAssignee([...(result || []), { id: undefined }])
      } else {
        setAssignee(result)
      }
    } else {
      if (selectedAssigneeId.length) {
        const user = data?.getAllMembersOfProject.find(
            (usr: UserDto) => usr.id === selectedAssigneeId[0]
        )
        setAssignee(user)
      } else {
        setAssignee(undefined)
      }
    }
    setIsModalOpen(false)
  }, [selectedAssigneeId, setAssignee, setIsModalOpen, data])

  const toggleAssigneeId = (id: string) => {
    if (multiSelection) {
      const index = selectedAssigneeId.indexOf(id)
      if (index === -1) {
        setSelectedAssigneeId([...selectedAssigneeId, id])
      } else {
        const newArray = [...selectedAssigneeId] // create a copy of the array
        newArray.splice(index, 1) // splice method modifies the array in-place
        setSelectedAssigneeId(newArray)
      }
    } else {
      setSelectedAssigneeId([id])
    }
  }

  return (
      <Modal animationType="slide" transparent visible={isModalOpen}>
        <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1 bg-mainBg">
        <ScrollView
            className="h-auto flex-1  backdrop-blur-sm"
            contentContainerStyle={{
              flexGrow: 1,
              width: '100%',
              alignItems: 'center',
            }}>
          <View className="h-auto w-full rounded-[8px] px-2 py-3 lg:m-7 lg:w-[600px] lg:px-0 lg:px-[24px]">
            <View className="h-full rounded-[8px] border border-inactive bg-white px-4 py-4 lg:mx-7">
              <View className="justify-between px-5">
                <View className="mb-4 w-full flex-row items-center justify-between">
                  <Text variant={TextVariantTypes.DEFAULT_18}>{t('Tasks.assignee.title')}</Text>
                  <Pressable onPress={() => setIsModalOpen(false)}>
                    <CloseIcon />
                  </Pressable>
                </View>

                <Divider />
              </View>

              {loading ? (
                  <View className="flex-1 items-center justify-center">
                    <Spinner status="warning" size="giant" />
                  </View>
              ) : (
                  <FlatList<UserDto | { id: undefined; userId?: undefined }>
                      className="px-5"
                      showsVerticalScrollIndicator={false}
                      data={members}
                      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                      renderItem={({ item, index }) => (
                          <Pressable onPress={() => toggleAssigneeId(item.id)}>
                            <AssigneeItem
                                key={item.id}
                                user={item}
                                isSelected={
                                    selectedAssigneeId.includes(item.id) ||
                                    selectedAssigneeId.includes(item.userId)
                                }
                            />
                            {index + 1 !== avatarColorPalette.length && <Divider />}
                          </Pressable>
                      )}
                  />
              )}

              <View className="justify-between px-5">
                <Divider />

                <Pressable
                    onPress={handleSelectColor}
                    className="mt-4 h-40px w-full items-center justify-center rounded-[8px] bg-mainAccent">
                  <SmallCheckIcon />
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
        </SafeAreaView>
        </View>
      </Modal>
  )
}

export default AssigneePickerModal
