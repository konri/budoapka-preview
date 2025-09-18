import React  from 'react'
import { useQuery } from '@apollo/client'
import {
  GET_USER_BY_ID,
  GetUserByIdQueryResponse,
} from '@/apollo/queries/members.schema'
import { Spinner } from '@ui-kitten/components'
import MemberDescription from '@components/CreateProject/MemberDescription'

interface MemberItemProps {
  id: string
  handleRemoveMember: () => void
}

const MemberItem = ({ id, handleRemoveMember }: MemberItemProps) => {
  const { data: res, loading } = useQuery<GetUserByIdQueryResponse>(
    GET_USER_BY_ID,
    { variables: { id } },
  )

  const { picture, name, email } = res?.getUserById || {}

  return loading ? (
    <Spinner status={'warning'} />
  ) : (
    <MemberDescription
      picture={picture}
      name={name}
      email={email}
      handleRemoveMember={handleRemoveMember}
    />
  )
}

export default MemberItem
