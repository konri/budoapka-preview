import { gql } from '@apollo/client'
import { UserRole } from '@config/model/userRole'

export const CREATE_CLIENT = gql`
  mutation {
    createClient {
      token
      role
    }
  }
`

export interface CreateAccountMutationResponse {
  [mutationName: string]: {
    role: UserRole
    token: string
  }
}

export const CREATE_CONTRACTOR = gql`
  mutation {
    createCooperator(data: { type: null }) {
      token
      role
    }
  }
`

export const CREATE_COMPANY_AND_MAKE_USER_OWNER = gql`
  mutation CreateCompanyAndMakeUserOwner(
    $name: String!
    $description: String!
    $taxId: String
    $logoId: String
    $address: String!
    $city: String!
    $postalCode: String
    $country: String!
    $cityOperate: [String!]!
    $portfolio: [String!]!
    $phone: String
    $slug: String
    $email: String
    $website: String
    $facebook: String
    $instagram: String
    $tiktok: String
  ) {
    createCompanyAndMakeUserOwner(
      data: {
        name: $name
        description: $description
        slug: $slug
        portfolio: $portfolio
        taxId: $taxId
        logoId: $logoId
        address: $address
        city: $city
        postalCode: $postalCode
        country: $country
        cityOperate: $cityOperate
        phone: $phone
        email: $email
        website: $website
        facebook: $facebook
        instagram: $instagram
        tiktok: $tiktok
      }
    ) {
      token
      role
    }
  }
`
