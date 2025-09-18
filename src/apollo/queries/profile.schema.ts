import { gql } from '@apollo/client'
import { UserRole } from '@config/model/userRole'

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile(
    $name: String
    $email: String
    $phone: String
    $birthDate: DateTime
    $picture: String
  ) {
    updateProfile(
      data: {
        name: $name
        email: $email
        phone: $phone
        birthDate: $birthDate
        picture: $picture
      }
    ) {
      email
      firstName
      picture
      name
    }
  }
`

export const DELETE_ACCOUNT = gql`
  mutation {
    removeProfile {
      email
      firstName
      picture
      name
    }
  }
`

export interface UserSchema {
  id: string
  email: string
  profileType: string
  picture: string
  role: UserRole
  name: string
  firstName: string
  surname: string
  language: string
  createdAt: Date
}

export interface GetUser {
  whoAmI: UserSchema
}

export const GET_USER_DETAILS = gql`
  query {
    whoAmI {
      role
      name
      firstName
      surname
      language
    }
  }
`
