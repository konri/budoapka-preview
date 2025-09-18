import { gql } from '@apollo/client'

import { FeedComment } from '@/apollo/queries/overview.schema'
import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { UploadedFileDto, UserDto } from '@/apollo/shared/model'

// createExpense
// createExpenseComment
// changeExpenseType
// getExpenses

export enum ExpenseType {
  TO_DO = 'TO_DO',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  PAID = 'PAID',
}

export const CREATE_EXPENSE = gql`
  mutation CreateExpense(
    $projectId: String!
    $title: String!
    $price: Float!
    $description: String!
    $uploadedFiles: [String!]!
  ) {
    createExpense(
      data: {
        projectId: $projectId
        title: $title
        price: $price
        description: $description
        uploadedFiles: $uploadedFiles
      }
    ) {
      id
    }
  }
`

export const CREATE_EXPENSE_COMMENT = gql`
  mutation CreateExpenseComment($id: String!, $comment: String!, $uploadedFiles: [String!]!) {
    createExpenseComment(
      data: { expenseId: $id, comment: $comment, uploadedFiles: $uploadedFiles }
    ) {
      id
    }
  }
`
export const CHANGE_TYPE_EXPENSE = gql`
  mutation ChangeExpenseType($id: String!, $type: ExpenseType!) {
    changeExpenseType(data: { expenseId: $id, type: $type }) {
      id
    }
  }
`
export interface ExpenseDTO {
  id: string
  creator: UserDto
  userBy?: UserDto
  project: ProjectDTO
  type: ExpenseType
  title: string
  description: string
  price: number
  uploadedFiles?: UploadedFileDto[]
  comments?: FeedComment[]
  createdAt: Date
  updatedAt: Date
}

export interface ALLExpenses {
  total: number
  items: ExpenseDTO[]
}

export interface GetAllExpensesResponse {
  getExpenses: ALLExpenses
}

export const GET_EXPENSES = gql`
  query GetExpenses(
    $projectId: String!
    $type: ExpenseType
    $search: String
    $fromDate: DateTime
    $toDate: DateTime
    $skip: Int
  ) {
    getExpenses(
      where: {
        projectId: $projectId
        type: $type
        search: $search
        fromDate: $fromDate
        toDate: $toDate
      }
      pagination: { take: 25, skip: $skip, sort: { field: "createdAt", order: desc } }
    ) {
      total
      items {
        id
        userBy {
          name
          picture
        }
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
        type
        title
        description
        price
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
export interface GetExpenseByIdResponse {
  getExpenseById: ExpenseDTO
}

export const GET_EXPENSE_BY_ID = gql`
  query GetExpenseById($id: String!) {
    getExpenseById(id: $id) {
       id
        userBy {
          name
          picture
        }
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
        type
        title
        description
        price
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