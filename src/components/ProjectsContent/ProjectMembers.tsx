import AddClientsCollaboratorsModal from '@components/CreateProject/AddClientsCollaboratorsModal'
import AddCooperatorsModal from '@components/CreateProject/AddCooperatorsModal'
import AddMembersSectionWrapper from '@components/CreateProject/AddMembersSectionWrapper'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import MemberDetailsModal from '@components/ProjectsContent/MemberDetailsModal'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useAppStore } from '@store/app'
import React, { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'

import { ColabUserDTO } from '@/apollo/queries/projects.schema'
import { UserDto } from '@/apollo/shared/model'
import { useTruncateName } from '@/services/useTruncateName'

enum MemberType {
  CLIENT = 'CLIENT',
  COOPERATOR = 'COOPERATOR',
  OTHER_COMPANY_OWNER = 'OTHER_COMPANY_OWNER',
}

interface ProjectMembersProps {
  isEditable: boolean
  isTask?: boolean
  isBackground?: boolean
  onlyClients?: boolean
  cooperators: ColabUserDTO[]
  setCooperators: (cooperators: ColabUserDTO[]) => void
  clients: ColabUserDTO[]
  setClients: (clients: ColabUserDTO[]) => void
  otherCompanyOwners: ColabUserDTO[]
  setOtherCompanyOwners: (otherCompanyOwners: ColabUserDTO[]) => void
}

const ProjectMembers = ({
  isEditable,
                          isTask = true,
                          isBackground = true,
  onlyClients,
  cooperators,
  setCooperators,
  clients,
  setClients,
  otherCompanyOwners,
  setOtherCompanyOwners,
}: ProjectMembersProps) => {
  const { t } = useTranslation()
  const [selectedMember, setSelectedMember] = useState<
    { user: ColabUserDTO; type: MemberType } | undefined
  >()

  const setAddMemberAccountId = useAppStore((state) => state.setAddMemberAccountId)

  const [isClientsModalOpen, setIsClientsModalOpen] = useState(false)
  const [isCooperatorsModalOpen, setIsCooperatorsModalOpen] = useState(false)
  const [isOwnersModalOpen, setIsOwnersModalOpen] = useState(false)

  const handleAddClient = useCallback(
    (id: string, name: string, user: UserDto) => {
      console.log('added user', user)
      setClients([...clients, { id, user }])
    },
    [clients]
  )

  const handleAddOtherCompanyOwners = useCallback(
    (id: string, name: string, user: UserDto) => {
      setOtherCompanyOwners([...otherCompanyOwners, { id, user }])
    },
    [otherCompanyOwners]
  )

  const getTasksKey = useCallback((count: number) => {
    if (count === 0) return 'Projects.item.taskMore'
    if (count === 1) return 'Projects.item.task'
    if (count < 10) return 'Projects.item.tasks'
    return 'Projects.item.tasksMore'
  }, [])

  useEffect(() => {
    setAddMemberAccountId('')
  }, [isCooperatorsModalOpen, isClientsModalOpen, isOwnersModalOpen])

  const handleRemoveMember = () => {
    if (selectedMember) {
      switch (selectedMember.type) {
        case MemberType.CLIENT:
          setClients(clients.filter((client) => client.id !== selectedMember.user.id))
          break
        case MemberType.COOPERATOR:
          setCooperators(
            cooperators.filter((cooperator) => cooperator.id !== selectedMember.user.id)
          )
          break
        case MemberType.OTHER_COMPANY_OWNER:
          setOtherCompanyOwners(
            otherCompanyOwners.filter((other) => other.id !== selectedMember.user.id)
          )
      }
    }
    setSelectedMember(undefined)
  }

  if (onlyClients) {
    return (
      <View className="w-full px-1">
        {clients.length ? (
          clients.map((client: ColabUserDTO) => (
            <View className="flex w-full flex-row items-center justify-between" key={client.id}>
              <View className="flex flex-row items-center">
                <MemberAvatar
                  picture={client?.user?.picture || ''}
                  small
                  onClick={() =>
                    setSelectedMember({
                      user: client,
                      type: MemberType.CLIENT,
                    })
                  }
                />
                <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2">
                  {/* eslint-disable-next-line react-hooks/rules-of-hooks */}
                  {useTruncateName(client?.user?.name || '', 20)}
                </Text>
              </View>
              <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2">
                {`${client?.user?.assignedTasks?.length || 0}`}
              </Text>
            </View>
          ))
        ) : (
          <Text variant={TextVariantTypes.DEFAULT_14}>{t('Members.noMembers')}</Text>
        )}
      </View>
    )
  }

  return (
    <>
      <View className="pb-3 w-full">
        <AddMembersSectionWrapper
          label={t('Projects.clients')}
          handleAddMembersButton={() => {
            setIsClientsModalOpen(true)
          }}
          noBorder
          isBackground={isBackground}
          isEditable={isEditable}>
          <View className="flex w-full">
            {clients.length ? (
              clients.map((client: ColabUserDTO) => (
                <View className="flex w-full flex-row items-center justify-between" key={client.id}>
                  <View className="flex flex-row items-center">
                    <MemberAvatar
                      picture={client?.user?.picture || ''}
                      small
                      onClick={() =>
                        setSelectedMember({
                          user: client,
                          type: MemberType.CLIENT,
                        })
                      }
                    />
                    <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2">
                      {/* eslint-disable-next-line react-hooks/rules-of-hooks */}
                      {useTruncateName(client?.user?.name || '', isTask ? 20: 40)}
                    </Text>
                  </View>
                  {isTask && ( <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2">
                    {`${client?.user?.assignedTasks?.length || 0} ${t(getTasksKey(client?.user?.assignedTasks?.length || 0))}`}
                  </Text>
                  )}
                </View>
              ))
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Members.noMembers')}</Text>
            )}
          </View>
        </AddMembersSectionWrapper>

        <AddMembersSectionWrapper
          label={t('Projects.colaborators')}
          handleAddMembersButton={() => {
            setIsCooperatorsModalOpen(true)
          }}
          noBorder
          isBackground={isBackground}
          isEditable={isEditable}>
          <View className="flex-row">
            {cooperators.length ? (
              cooperators.map((cooperator: ColabUserDTO) => (
                <View
                  className="flex w-full flex-row items-center justify-between"
                  key={cooperator.id}>
                  <View className="flex flex-row items-center">
                    <MemberAvatar
                      picture={cooperator?.user?.picture || ''}
                      small
                      onClick={() =>
                        setSelectedMember({
                          user: cooperator,
                          type: MemberType.CLIENT,
                        })
                      }
                    />
                    <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2">
                      {/* eslint-disable-next-line react-hooks/rules-of-hooks */}
                      {useTruncateName(cooperator?.user?.name || '', isTask ? 20: 40)}
                    </Text>
                  </View>
                  {isTask && (
                    <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2 text-right">
                      {`${cooperator?.user?.assignedTasks?.length || 0} ${t(getTasksKey(cooperator?.user?.assignedTasks?.length || 0))}`}
                    </Text>
                  )}
                </View>
              ))
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Members.noMembers')}</Text>
            )}
          </View>
        </AddMembersSectionWrapper>

        <AddMembersSectionWrapper
          label={t('Projects.bisAssociates')}
          handleAddMembersButton={() => {
            setIsOwnersModalOpen(true)
          }}
          noBorder
          isBackground={isBackground}
          isEditable={isEditable}>
          <View className="flex-row">
            {otherCompanyOwners.length ? (
              otherCompanyOwners.map((otherCompanyOwner: ColabUserDTO) => (
                <View
                  className="flex w-full flex-row items-center justify-between"
                  key={otherCompanyOwner.id}>
                  <View className="flex flex-row items-center">
                    <MemberAvatar
                      picture={otherCompanyOwner?.user?.picture || ''}
                      small
                      onClick={() =>
                        setSelectedMember({
                          user: otherCompanyOwner,
                          type: MemberType.CLIENT,
                        })
                      }
                    />
                    <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2">
                      {/* eslint-disable-next-line react-hooks/rules-of-hooks */}
                      {useTruncateName(otherCompanyOwner?.user?.name || '', isTask ? 20: 40)}
                    </Text>
                  </View>
                  {isTask  && (
                    <Text variant={TextVariantTypes.DEFAULT_14} className="ml-2 text-right">
                      {`${otherCompanyOwner?.user?.assignedTasks?.length || 0} ${t(getTasksKey(otherCompanyOwner?.user?.assignedTasks?.length || 0))}`}
                    </Text>
                  )}
                </View>
              ))
            ) : (
              <Text variant={TextVariantTypes.DEFAULT_14}>{t('Members.noMembers')}</Text>
            )}
          </View>
        </AddMembersSectionWrapper>
      </View>

      <AddClientsCollaboratorsModal
        isModalOpen={isClientsModalOpen}
        setIsModalOpen={setIsClientsModalOpen}
        role={UserRole.CLIENT}
        addMember={handleAddClient}
        addedMembers={clients.map((client) => client.id)}
      />
      <AddCooperatorsModal
        isModalOpen={isCooperatorsModalOpen}
        setIsModalOpen={setIsCooperatorsModalOpen}
        setCooperatorsWithDetails={setCooperators}
        currentCooperators={cooperators.map((cooperator) => cooperator.id)}
      />
      <AddClientsCollaboratorsModal
        isModalOpen={isOwnersModalOpen}
        setIsModalOpen={setIsOwnersModalOpen}
        role={UserRole.OWNER}
        addMember={handleAddOtherCompanyOwners}
        addedMembers={otherCompanyOwners.map((otherCompany) => otherCompany.id)}
      />
      {selectedMember && (
        <MemberDetailsModal
          open={!!selectedMember}
          close={() => setSelectedMember(undefined)}
          member={selectedMember.user}
          isEditable={isEditable}
          handleRemoveMember={handleRemoveMember}
        />
      )}
    </>
  )
}

export default ProjectMembers
