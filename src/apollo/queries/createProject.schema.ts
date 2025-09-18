import { gql } from '@apollo/client'

export const CREATE_PROJECT = gql`
  mutation CreateProject(
    $name: String!
    $address: String!
    $city: String!
    $color: String!
    $cooperators: [String!]
    $clients: [String!]
    $otherCompanyOwners: [String!]
  ) {
    createProject(
      data: {
        name: $name
        address: $address
        city: $city
        color: $color
        cooperators: $cooperators
        clients: $clients
        otherCompanyOwners: $otherCompanyOwners
      }
    ) {
      id
      name
    }
  }
`

export interface CreateProjectMutationResponse {
  createProject: {
    id: string
    name: string
  }
}
