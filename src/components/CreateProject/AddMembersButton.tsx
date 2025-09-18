import React from 'react'
import { Pressable } from 'react-native'
import AddPersonIcon from '@assets/icons/addPersonIcon.svg'

interface AddMembersButtonProps {
  handleButtonPress: () => void
}

const AddMembersButton = ({ handleButtonPress }: AddMembersButtonProps) => {
  return (
    <Pressable
      onPress={handleButtonPress}
      className="bg-mainAccent rounded-[8px] h-24px w-48px justify-center items-center"
    >
      <AddPersonIcon />
    </Pressable>
  )
}

export default AddMembersButton
