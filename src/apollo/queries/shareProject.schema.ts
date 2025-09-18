import { gql } from '@apollo/client'

import { ProjectDTO } from '@/apollo/queries/projects.schema'

export interface ShareDTO {
  id: string
  friendlyName: string
  createdAt: Date
  project?: ProjectDTO
}

export const REMOVE_SHARE = gql`
  mutation DeleteShareProject($shareId: String!) {
    deleteShareProject(shareId: $shareId) {
      id
    }
  }
`
export const ADD_SHARE_LINK = gql`
  mutation ShareProject($projectId: String!, $friendlyName: String) {
    shareProject(projectId: $projectId, friendlyName: $friendlyName) {
      id
    }
  }
`

export interface GetSharesByProjectResponse {
  getAllShareProjects: ShareDTO[]
}
export const GET_SHARES_BY_PROJECT = gql`
  query GetAllShareProjects($projectId: String!) {
    getAllShareProjects(projectId: $projectId) {
      id
      friendlyName
      createdAt
    }
  }
`
