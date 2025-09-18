import { gql } from '@apollo/client'

import { Feed } from '@/apollo/queries/overview.schema'
import { UploadedFileDto } from "@/apollo/shared/model";

export interface AllFilesByProjects {
  total: number
  items: UploadedFileDto[]
}

export interface GetUploadedFilesByProjectResponse {
  getUploadedFilesByProject: AllFilesByProjects
}

export const GET_ALL_FILES_PER_PROJECT = gql`
  query GetUploadedFilesByProject($projectId: String!, $skip: Int) {
    getUploadedFilesByProject(
      projectId: $projectId
      pagination: { take: 9, skip: $skip, sort: { field: "createdAt", order: desc } }
    ) {
      total
      items {
        id
        fileName
        filePath
        filePreview
        createdAt
        user {
          name
          picture
        }
      }
    }
  }
`



export const GET_ALL_FEEDS_BY_PROJECT = gql`
  query AllFeedsForProject(
    $projectId: String!
    $search: String
    $tags: [String!]
    $fromDate: DateTime
    $toDate: DateTime
    $hasFiles: Boolean
    $skip: Int
  ) {
    allFeedsForProject(
      where: {
        projectId: $projectId
        search: $search
        tags: $tags
        hasFiles: $hasFiles
        fromDate: $fromDate
        toDate: $toDate
      }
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
        title
        description
        isExpired
        isCompanyExpired
        uploadedFiles {
          fileName
          filePath
          filePreview
        }
        tags {
          id
          name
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
      }
    }
  }
`
export interface GetFeedByIdResponse {
  getFeedById: Feed
}

export const GET_FEED_BY_ID = gql`
  query GetFeedById($id: String!) {
    getFeedById(id: $id) {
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
      title
      description
      uploadedFiles {
        fileName
        filePath
        filePreview
      }
      tags {
        id
        name
      }
      createdAt
      isExpired
      isCompanyExpired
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
    }
  }
`
