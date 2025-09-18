import { gql } from '@apollo/client'
import {ProjectDto, UserDto} from '@/apollo/shared/model'

export interface ReviewDTO {
  id: string
  user: UserDto
  project: ProjectDto
  rating: number
  comment: string
  incognito: boolean
  createdAt: string
  uploadedFiles: Array<{
    id: string
    filePath: string
    fileName: string
    filePreview: string
  }>
  comments: Array<{
    id: string
    comment: string
    user: UserDto
    createdAt: string
    uploadedFiles: Array<{
      id: string
      filePath: string
      fileName: string
      filePreview: string
    }>
  }>
}

export const CREATE_REVIEW = gql`
  mutation CreateReview(
    $projectId: String!
    $rating: Int!
    $comment: String!
    $incognito: Boolean
    $uploadedFiles: [String!]!
  ) {
    createReview(
      data: {
        projectId: $projectId
        rating: $rating
        comment: $comment
        incognito: $incognito
        uploadedFiles: $uploadedFiles
      }
    ) {
      id
      comment
    }
  }
`

export const UPDATE_REVIEW = gql`
  mutation UpdateReview(
    $id: String!
    $rating: Int!
    $comment: String!
    $incognito: Boolean
    $uploadedFiles: [String!]!
  ) {
    updateReview(
      id: $id
      data: {
        rating: $rating
        comment: $comment
        incognito: $incognito
        uploadedFiles: $uploadedFiles
      }
    ) {
      id
      comment
    }
  }
`

export const CREATE_REVIEW_COMMENT = gql`
  mutation CreateReviewComment(
    $id: String!
    $comment: String!
    $uploadedFiles: [String!]!
  ) {
    createReviewComment(
      data: {
        reviewId: $id
        comment: $comment
        uploadedFiles: $uploadedFiles
      }
    ) {
      id
      comment
    }
  }
`

export interface GetReviewsPerProjectResponse {
  getReviewsPerProject: ReviewDTO[]
}

export const GET_REVIEWS_PER_PROJECT = gql`
  query GetReviewsPerProject($id: String!) {
    getReviewsPerProject(projectId: $id) {
      id
      rating
      comment
      incognito
      createdAt
      user {
        id
        name
        picture
      }
      project {
        id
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
      uploadedFiles {
        id
        filePath
        fileName
        filePreview
      }
      comments {
        id
        comment
        createdAt
        user {
          id
          name
          email
          picture
        }
        uploadedFiles {
          id
          filePath
          fileName
          filePreview
        }
      }
    }
  }
`

export interface GetMyReviewPerProjectResponse {
  getMyReviewPerProject: ReviewDTO[]
}

export const GET_MY_REVIEW_PER_PROJECT = gql`
  query GetMyReviewPerProject($id: String!) {
    getMyReviewPerProject(projectId: $id) {
      id
      rating
      comment
      incognito
      createdAt
      user {
        id
        name
        picture
      }
      project {
        id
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
      uploadedFiles {
        id
        filePath
        fileName
        filePreview
      }
      comments {
        id
        comment
        createdAt
        user {
          id
          name
          email
          picture
        }
        uploadedFiles {
          id
          filePath
          fileName
          filePreview
        }
      }
    }
  }
`

export interface GetReviewByIdResponse {
  getReviewById: ReviewDTO
}

export const GET_REVIEW_BY_ID = gql`
  query GetReviewById($id: String!) {
    getReviewById(id: $id) {
     id
      rating
      comment
      incognito
      createdAt
      user {
        id
        name
        picture
      }
      project {
        id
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
      uploadedFiles {
        id
        filePath
        fileName
        filePreview
      }
      comments {
        id
        comment
        createdAt
        user {
          id
          name
          email
          picture
        }
        uploadedFiles {
          id
          filePath
          fileName
          filePreview
        }
      }
    }
  }
`
