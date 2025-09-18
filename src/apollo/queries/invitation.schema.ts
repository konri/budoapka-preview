import { gql } from '@apollo/client'

import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { UserDto } from '@/apollo/shared/model'

export interface InvitationToProjectDTO {
  id: string
  user?: UserDto
  invitedBy: UserDto
  email: string
  createdAt: Date
  isExpired: boolean
  project: ProjectDTO
}

export const ACCEPT_INVITATION_TO_PROJECT = gql`
  mutation AcceptInvitationToProject($id: String!) {
    acceptInvitationToProject(id: $id) {
      id
    }
  }
`
export const INVITE_TO_PROJECT = gql`
  mutation InviteToProject($projectId: String!, $email: String!) {
    inviteToProject(projectId: $projectId, email: $email) {
      id
    }
  }
`

export interface GetInviteToProjectDetailsResponse {
  inviteToProjectDetails: InvitationToProjectDTO
}

export const GET_INVITATION_TO_PROJECT_DETAILS = gql`
  query InviteToProjectDetails($id: String!) {
    inviteToProjectDetails(id: $id) {
      id
      project {
        name
        address
        city
        state
        color
        company {
          id
          name
          logo {
            filePath
          }
        }
      }
      invitedBy {
        name
        firstName
        surname
        picture
      }
      email
      createdAt
    }
  }
`

export interface GetInvitationsToProjectDetailsResponse {
  getMyInvitationsToProject: InvitationToProjectDTO[]
}

export const GET_INVITATIONS_TO_PROJECT = gql`
  query GetMyInvitationsToProject($projectId: String!) {
    getMyInvitationsToProject(projectId: $projectId) {
      id
      project {
        name
        color
        company {
          id
          name
          logo {
            filePath
          }
        }
      }
      invitedBy {
        name
        firstName
        surname
        picture
      }
      user {
        name
        firstName
        surname
        picture
      }
      email
      createdAt
    }
  }
`
