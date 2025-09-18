import React from 'react'
import { Pressable } from 'react-native'
import { useTranslation } from 'react-i18next'
import PlusIcon from '@assets/icons/plusIcon.svg'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import { Spinner } from '@ui-kitten/components'
import Colors from '@constants/colors'

interface AddProjectButtonProps {
  handleAddProject: () => void
  isLoading: boolean
  isDisabled: boolean
}

const AddProjectButton = ({
  handleAddProject,
  isLoading,
  isDisabled,
}: AddProjectButtonProps) => {
  const { t } = useTranslation()

  return (
    <Pressable
      className="w-full h-40px rounded-[8px] bg-mainAccent justify-center items-center flex-row mt-5 mb-[60px]"
      onPress={handleAddProject}
      disabled={isDisabled}
      style={{
        backgroundColor: isDisabled ? Colors.inactive : Colors.mainAccent,
      }}
    >
      {isLoading ? (
        <Spinner status="control" />
      ) : (
        <>
          <PlusIcon width={40} />
          <Text variant={TextVariantTypes.WHITE_17}>
            {t('CreateProject.addProject')}
          </Text>
        </>
      )}
    </Pressable>
  )
}

export default AddProjectButton
