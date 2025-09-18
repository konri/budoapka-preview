import { gql } from '@apollo/client'
import { UserDto } from '@/apollo/shared/model'
import { ColabUserDTO } from '@/apollo/queries/projects.schema'

export const GET_USER_BY_ID = gql`
  query GetUserById($id: String!) {
    getUserById(id: $id) {
      id
      userId
      email
      picture
      role
      name
    }
  }
`

export const MY_COOPERATORS = gql`
  query {
    myCooperators {
      displayName
      cooperator {
        id
        user {
          picture
          name
          email
        }
      }
    }
  }
`

export interface GetUserByIdQueryResponse {
  getUserById: UserDto
}

export interface CooperatorItem {
  displayName: string
  cooperator: ColabUserDTO
}

export interface MyCooperatorsQueryResponse {
  myCooperators: CooperatorItem[]
}

export const ADD_COOPERATOR_TO_COMPANY = gql`
  mutation AddCooperatorToCompany($name: String!, $cooperatorId: String!) {
    addCooperatorToCompany(data: { name: $name, cooperatorId: $cooperatorId }) {
      id
      user {
        id
        email
        name
        firstName
        picture
      }
    }
  }
`

export const DELETE_COOPERATOR_FROM_COMPANY = gql`
  mutation deleteCooperatorFromCompany($cooperatorId: String!) {
    deleteCooperatorFromCompany(cooperatorId: $cooperatorId) {
      id
    }
  }
`
