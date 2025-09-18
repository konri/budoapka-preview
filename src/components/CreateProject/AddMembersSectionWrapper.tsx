import AddMembersButton from '@components/CreateProject/AddMembersButton'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React from 'react'
import { View } from 'react-native'

interface AddMembersSectionWrapperProps {
  children: React.ReactNode
  handleAddMembersButton: () => void
  label: string
  noBorder?: boolean
  isEditable?: boolean
  isBackground?: boolean
}

const AddMembersSectionWrapper = ({
                                    children,
                                    handleAddMembersButton,
                                    label,
                                    noBorder,
                                    isEditable,
                                    isBackground = true,
                                  }: AddMembersSectionWrapperProps) => {
  return (
      <View
          className={`my-1 w-full rounded-[8px] border-lightNeutral ${!noBorder ? 'border p-6' : ''} ${isBackground ? 'bg-white' : ''}`}>
        <View className="w-full flex-row items-center justify-between">
          <Text
              variant={isBackground ? TextVariantTypes.NEUTRAL_12 : TextVariantTypes.DEFAULT_14}>
            {label}
          </Text>
          {isEditable && <AddMembersButton handleButtonPress={handleAddMembersButton} />}
        </View>
        <View>{children}</View>
      </View>
  )
}

export default AddMembersSectionWrapper
