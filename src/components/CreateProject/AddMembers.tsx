import React, { useCallback, useEffect, useState } from 'react'
import Text from '@components/shared/Text'
import { View } from 'react-native'
import { useTranslation } from 'react-i18next'
import AddClientsCollaboratorsModal from '@components/CreateProject/AddClientsCollaboratorsModal'
import AddCooperatorsModal from '@components/CreateProject/AddCooperatorsModal'
import AddMembersSectionWrapper from '@components/CreateProject/AddMembersSectionWrapper'
import { TextVariantTypes } from '@constants/textVariants'
import { UserRole } from '@config/model/userRole'
import MemberItem from '@components/CreateProject/MemberItem'
import { useAppStore } from '@store/app'
import { useMembersStore } from '@store/members'

interface AddMembersProps {
  cooperators: string[]
  setCooperators: (cooperators: string[]) => void
  clients: string[]
  setClients: (clients: string[]) => void
  otherCompanyOwners: string[]
  setOtherCompanyOwners: (otherCompanyOwners: string[]) => void
}

const AddMembers = ({
  cooperators,
  setCooperators,
  clients,
  setClients,
  otherCompanyOwners,
  setOtherCompanyOwners,
}: AddMembersProps) => {
  const { t } = useTranslation()

  const setAddMemberAccountId = useAppStore(
    (state) => state.setAddMemberAccountId,
  )

  const cooperatorsInCompanyIds = useMembersStore(
    (state) => state.cooperatorIds,
  )

  const [isClientsModalOpen, setIsClientsModalOpen] = useState(false)
  const [isCooperatorsModalOpen, setIsCooperatorsModalOpen] = useState(false)
  const [isOwnersModalOpen, setIsOwnersModalOpen] = useState(false)

  useEffect(() => {
    setCooperators(
      cooperators.filter((cooperator) =>
        cooperatorsInCompanyIds.includes(cooperator),
      ),
    )
  }, [cooperatorsInCompanyIds])

  const handleAddClient = useCallback(
    (id: string) => {
      setClients([...clients, id])
    },
    [clients],
  )

  const handleAddOtherCompanyOwners = useCallback(
    (id: string) => {
      setOtherCompanyOwners([...otherCompanyOwners, id])
    },
    [otherCompanyOwners],
  )

  useEffect(() => {
    setAddMemberAccountId('')
  }, [isCooperatorsModalOpen, isClientsModalOpen, isOwnersModalOpen])

  return (
    <>
      <View className="py-3">
        <AddMembersSectionWrapper
          handleAddMembersButton={() => setIsCooperatorsModalOpen(true)}
          label={t('CreateProject.yourTeam')}
          isEditable
        >
          {cooperators.length ? (
            cooperators.map((cooperatorId: string) => (
              <MemberItem
                key={cooperatorId}
                id={cooperatorId}
                handleRemoveMember={() =>
                  setCooperators(
                    cooperators.filter((id) => id !== cooperatorId),
                  )
                }
              />
            ))
          ) : (
            <Text variant={TextVariantTypes.DEFAULT_14}>
              {t('Members.noMembers')}
            </Text>
          )}
        </AddMembersSectionWrapper>

        <AddMembersSectionWrapper
          handleAddMembersButton={() => setIsClientsModalOpen(true)}
          label={t('CreateProject.clients')}
          isEditable
        >
          {clients.length ? (
            clients.map((clientId: string) => (
              <MemberItem
                key={clientId}
                id={clientId}
                handleRemoveMember={() =>
                  setClients(clients.filter((id) => id !== clientId))
                }
              />
            ))
          ) : (
            <Text variant={TextVariantTypes.DEFAULT_14}>
              {t('Members.noClients')}
            </Text>
          )}
        </AddMembersSectionWrapper>

        <AddMembersSectionWrapper
          handleAddMembersButton={() => setIsOwnersModalOpen(true)}
          label={t('CreateProject.collaborators')}
          isEditable
        >
          {otherCompanyOwners.length ? (
            otherCompanyOwners.map((ownerId: string) => (
              <MemberItem
                key={ownerId}
                id={ownerId}
                handleRemoveMember={() =>
                  setOtherCompanyOwners(
                    otherCompanyOwners.filter((id) => id !== ownerId),
                  )
                }
              />
            ))
          ) : (
            <Text variant={TextVariantTypes.DEFAULT_14}>
              {t('Members.noMembers')}
            </Text>
          )}
        </AddMembersSectionWrapper>
      </View>

      <AddClientsCollaboratorsModal
        isModalOpen={isClientsModalOpen}
        setIsModalOpen={setIsClientsModalOpen}
        role={UserRole.CLIENT}
        addMember={handleAddClient}
        addedMembers={clients}
      />
      <AddCooperatorsModal
        isModalOpen={isCooperatorsModalOpen}
        setIsModalOpen={setIsCooperatorsModalOpen}
        setCooperators={setCooperators}
        currentCooperators={cooperators}
      />
      <AddClientsCollaboratorsModal
        isModalOpen={isOwnersModalOpen}
        setIsModalOpen={setIsOwnersModalOpen}
        role={UserRole.OWNER}
        addMember={handleAddOtherCompanyOwners}
        addedMembers={otherCompanyOwners}
      />
    </>
  )
}

export default AddMembers
