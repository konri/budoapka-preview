import AddMembersSectionWrapper from '@components/CreateProject/AddMembersSectionWrapper'
import MemberDescription from '@components/CreateProject/MemberDescription'
import React, { useState } from 'react'
import AssigneePickerModal from '@components/TaskContent/AssigneePickerModal'
import { useTranslation } from 'react-i18next'
import { useFilterContext } from '@components/Filters/FiltersProvider'
import { UserDto } from '@/apollo/shared/model'
import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import Checkbox from '@components/shared/Checkbox'
import {Pressable, View} from 'react-native'

interface AssigneeSelectorProps {
  projectId: string
}

interface AssigneeSelectorItemProps {
  selectAssignee: UserDto
}

const AssigneeSelectorItem = ({
  selectAssignee,
}: AssigneeSelectorItemProps) => {
  const { t } = useTranslation()
  if (selectAssignee.id) {
    return (
      <MemberDescription
        key={selectAssignee.id}
        picture={selectAssignee.picture}
        name={selectAssignee.name}
        email={selectAssignee.email}
      />
    )
  }
  return (
    <View className="justify-between items-center flex-row py-4">
      <Text variant={TextVariantTypes.DEFAULT_18}>
        {t('Tasks.assignee.unassign')}
      </Text>
    </View>
  )
}

const AssigneeSelector = ({ projectId }: AssigneeSelectorProps) => {
  const [showAssigneeModal, setShowAssigneeModal] = useState(false)
  const { t } = useTranslation()
  const { taskAssignee, setTaskAssignee } = useFilterContext()
  return (
    <Pressable onPress={() => setShowAssigneeModal(true)}>
      <AddMembersSectionWrapper
        handleAddMembersButton={() => setShowAssigneeModal(true)}
        label={t('Tasks.assignee.label')}
        isEditable
      >
        {taskAssignee.map((selectAssignee) => (
          <AssigneeSelectorItem selectAssignee={selectAssignee} />
        ))}
      </AddMembersSectionWrapper>
      <AssigneePickerModal
        multiSelection
        assigneeIdSelected={taskAssignee.map((assignee) => assignee.id)}
        isModalOpen={showAssigneeModal}
        setIsModalOpen={setShowAssigneeModal}
        setAssignee={setTaskAssignee}
        projectId={projectId}
      />
    </Pressable>
  )
}

export default AssigneeSelector
