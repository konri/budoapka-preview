import { gql } from '@apollo/client'

import { FeedComment } from '@/apollo/queries/overview.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { UploadedFileDto, UserDto } from '@/apollo/shared/model'

export const CREATE_CLIENT_REQUEST = gql`
  mutation CreateClientRequest(
    $projectId: String!
    $assigneeId: String!
    $description: String!
    $uploadedFiles: [String!]!
  ) {
    createClientRequest(
      data: {
        projectId: $projectId
        assigneeId: $assigneeId
        description: $description
        uploadedFiles: $uploadedFiles
      }
    ) {
      id
    }
  }
`
export const CREATE_CLIENT_REQUEST_COMMENT = gql`
  mutation CreateClientRequestComment($id: String!, $comment: String!, $uploadedFiles: [String!]!) {
    createClientRequestComment(
      data: { clientRequestId: $id, comment: $comment, uploadedFiles: $uploadedFiles }
    ) {
      id
    }
  }
`

export interface ClientRequestDTO {
  id: string
  creator: UserDto
  project: ProjectDTO
  assigneeOwner: UserDto
  description: string
  uploadedFiles?: UploadedFileDto[]
  comments?: FeedComment[]
  createdAt: Date
  updatedAt: Date
}

export interface ALLClientRequests {
  total: number
  items: ClientRequestDTO[]
}

export interface GetAllClientRequestsResponse {
  getClientRequests: ALLClientRequests
}

export const GET_ALL_CLIENT_REQUESTS_BY_PROJECT = gql`
  query GetClientRequests(
    $projectId: String!
    $search: String
    $fromDate: DateTime
    $toDate: DateTime
    $skip: Int
  ) {
    getClientRequests(
      where: { projectId: $projectId, search: $search, fromDate: $fromDate, toDate: $toDate }
      pagination: { take: 25, skip: $skip, sort: { field: "createdAt", order: desc } }
    ) {
      total
      items {
        id
        creator {
          name
          picture
        }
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
        assigneeOwner {
          name
          picture
        }
        description
        isExpired
        isCompanyExpired
        uploadedFiles {
          fileName
          filePath
          filePreview
        }
        createdAt
        comments {
          id
          createdAt
          comment
          user {
            picture
            name
          }
          uploadedFiles {
            fileName
            filePath
            filePreview
          }
        }
        isExpired
        isCompanyExpired
        createdAt
      }
    }
  }
`
export const GET_CLIENT_REQUEST_BY_ID = gql`
  query GetClientRequestById($id: String!) {
    getClientRequestById(id: $id) {
        id
        creator {
          name
          picture
        }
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
        assigneeOwner {
          name
          picture
        }
        description
        isExpired
        isCompanyExpired
        uploadedFiles {
          fileName
          filePath
          filePreview
        }
        createdAt
        comments {
          id
          createdAt
          comment
          user {
            picture
            name
          }
          uploadedFiles {
            fileName
            filePath
            filePreview
          }
        }
        isExpired
        isCompanyExpired
        createdAt
    }
  }
`

export interface GetClientRequestByIdResponse {
  getClientRequestById: ClientRequestDTO
}
