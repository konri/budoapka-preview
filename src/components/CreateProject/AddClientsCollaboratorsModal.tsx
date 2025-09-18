import AddMember from '@components/shared/AddMember'
import HeaderNav from '@components/shared/HeaderNav'
import { UserRole } from '@config/model/userRole'
import React from 'react'
import { Modal, SafeAreaView, ScrollView, View } from 'react-native'

import { UserDto } from '@/apollo/shared/model'

interface AddClientsCollaboratorsModalProps {
  isModalOpen: boolean
  setIsModalOpen: (isOpen: boolean) => void
  role: UserRole
  addMember: (id: string, name: string, user: UserDto) => void
  addedMembers: string[]
}

const AddClientsCollaboratorsModal = ({
  isModalOpen,
  setIsModalOpen,
  role,
  addMember,
  addedMembers,
}: AddClientsCollaboratorsModalProps) => {
  return (
    <Modal animationType="slide" transparent visible={isModalOpen}>
      <View className="flex-1 bg-black/50 backdrop-blur-sm">
        <SafeAreaView className="flex-1">
        <ScrollView
          className="flex-1 backdrop-blur-sm"
          contentContainerStyle={{
            flexGrow: 1,
            width: '100%',
            alignItems: 'center',
          }}
        >
          <View className="w-full px-2 lg:w-[600px] lg:px-0">
            <HeaderNav label="" closeCallback={() => setIsModalOpen(false)} />

            <AddMember
              role={role}
              addMember={addMember}
              addedMembers={addedMembers}
              setIsModalOpen={setIsModalOpen}
            />
          </View>
        </ScrollView>
              </SafeAreaView>
      </View>
    </Modal>
  )
}

export default AddClientsCollaboratorsModal
