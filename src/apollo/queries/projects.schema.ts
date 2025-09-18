import { gql } from '@apollo/client'
import ShoppingItem from '@components/ShoppingListContent/ShoppingItem'
import { ProjectState } from '@config/model/project'

import { CompanyDTO } from '@/apollo/queries/company.schema'
import { Feed } from '@/apollo/queries/overview.schema'
import { ShoppingItemDTO } from '@/apollo/queries/shoppingList.schema'
import { PageableResponse, UserDto } from '@/apollo/shared/model'

export interface ColabUserDTO {
  id: string
  type?: any
  user: UserDto
}

export interface ProjectTaskDetails {
  completed: number
  inProgress: number
  toDo: number
  dueDateAfterCurrent: number
}
export interface ProjectDTO {
  id: string
  company: CompanyDTO
  name: string
  color: string
  state: ProjectState
  address: string
  city: string
  lastUpdate: Date
  unReadNotifications?: number
  deadline?: string
  taskInProgress: number
  favourite: boolean
  taskDetails?: ProjectTaskDetails
  isExpired?: boolean
  isCompanyExpired?: boolean
  createdAt: string
  clients: ColabUserDTO[]
  cooperators: ColabUserDTO[]
  otherCompanyOwners: ColabUserDTO[]
}

export interface GetMyColabResponse {
  getMyCollabProjects: PageableResponse<any>
}

export const GET_MY_COLAB_PROJECTS_ALL = gql`
  query GetMyCollabProjects {
    getMyCollabProjects(where: {}) {
      total
      items {
        id
        name
        company {
          id
          name
          companyOwner {
            user {
              id
            }
          }
          logo {
            filePath
          }
        }
        address
        city
        color
        lastUpdate
        isExpired
        isCompanyExpired
      }
    }
  }
`

export interface GetProjectByShareIdResponse {
  getProjectByShareId: {
    id: string
    name: string
    address: string
    city: string
    state: ProjectState
    color: string
    company: CompanyDTO
    shoppingItems: ShoppingItemDTO[]
    feeds?: Feed[]
  }
}

export const GET_MY_SHARED_PROJECT = gql`
  query getProjectByShareId($shareKey: String!) {
    getProjectByShareId(shareKey: $shareKey) {
      id
      name
      address
      city
      state
      color
      company {
        name
        logo {
          filePath
        }
      }

      shoppingItems {
        id
        user {
          name
          email
            picture
        }
        project {
          name
        }
        name
        price
        quantity
        link
        description
        promotion
        isPurchased
        tags {
          id
          name
        }
        thumbnailUrl
        thumbnailFile {
          filePath
        }
        comments {
          user {
            name
            email
          }
          comment
        }
        createdAt
      }

      feeds {
        id
        creator {
          name
          picture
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

export interface GetAllProjectsWithDetailsResponse {
  getMyCollabProjectsWithDetails: PageableResponse<ProjectDTO>
}
export const GET_ALL_PROJECTS_WITH_DETAILS = gql`
  query GetMyCollabProjectsWithDetails(
    $search: String
    $myProjects: Boolean
    $name: String
    $color: String
    $city: String
    $state: ProjectState
    $fromDate: DateTime
    $toDate: DateTime
    $skip: Int
  ) {
    getMyCollabProjectsWithDetails(
      where: {
        search: $search
        myProjects: $myProjects
        name: $name
        color: $color
        city: $city
        state: $state
        fromDate: $fromDate
        toDate: $toDate
      }
      pagination: { take: 1000, skip: $skip, sort: { field: "createdAt", order: desc } }
    ) {
      total
      items {
        id
        name
        address
        state
        city
        color
        taskInProgress
        favourite
        lastUpdate
        unReadNotifications
        deadline
        createdAt
        taskDetails {
          completed
          inProgress
          toDo
          dueDateAfterCurrent
        }
        company {
          id
          name
          logo {
            filePath
          }
          companyOwner {
            id
          }
        }
        clients {
          id
          user {
            name
            picture
            email
            assignedTasks {
              id
              dueDate
              state
            }
          }
        }
        cooperators {
          type
          id
          user {
            name
            picture
            assignedTasks {
              id
              dueDate
              state
            }
            email
          }
        }
        otherCompanyOwners {
          id
          user {
            name
            picture
            email
            assignedTasks {
              id
              dueDate
              state
            }
          }
        }
      }
    }
  }
`

export const UPDATE_PROJECT = gql`
  mutation UpdateProject(
    $id: String!
    $name: String!
    $color: String!
    $address: String!
    $city: String!
    $state: ProjectState
    $otherCompanyOwners: [String!]!
    $cooperators: [String!]!
    $clients: [String!]!
  ) {
    updateProject(
      data: {
        id: $id
        name: $name
        color: $color
        address: $address
        state: $state
        city: $city
        otherCompanyOwners: $otherCompanyOwners
        cooperators: $cooperators
        clients: $clients
      }
    ) {
      id
    }
  }
`

export interface City {
  name: string
}

export interface GetAllProjectCities {
  getAllCities: City[]
}

export const GET_CITY_PROJECT = gql`
  query {
    getAllCities {
      name
    }
  }
`

export const TOGGLE_FAVOURITE = gql`
  mutation ToggleFavourite($projectId: String!) {
    toggleFavourite(projectId: $projectId) {
      id
    }
  }
`

export interface GetMyColabProjectByIdResponse {
  getMyColabProjectById: ProjectDTO
}

export const GET_PROJECT_BY_ID = gql`
  query GetMyColabProjectById($id: String!) {
    getMyColabProjectById(id: $id) {
      id
      name
      address
      state
      city
      color
      taskInProgress
      favourite
      lastUpdate
      createdAt
      company {
        id
        name
        companyOwner {
          id
        }
      }
      clients {
        id
        user {
          name
          picture
          email
        }
      }
      cooperators {
        type
        id
        user {
          name
          picture
          email
        }
      }
      otherCompanyOwners {
        id
        user {
          name
          picture
          email
        }
      }
    }
  }
`
