import { gql } from '@apollo/client'

export const SET_TOKEN_TO_USER = gql`
  mutation SetNotificationToken($token: String!) {
    setNotificationToken(token: $token) {
      id
      token
    }
  }
`
