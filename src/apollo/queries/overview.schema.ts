import { gql } from '@apollo/client'
import { UserRole } from '@config/model/userRole'
import { ProjectState } from '@config/model/project'
import { CompanyDTO } from '@/apollo/queries/company.schema'
import { ProjectDto, UploadedFileDto, UserDto } from '@/apollo/shared/model'
import { ProjectDTO } from '@/apollo/queries/projects.schema'

export const GET_MY_USER_DETAILS = gql`
  query {
    getMyUserDetails {
      userId
      id
      email
      role
      picture
      name
      birthDate
      firstName
      profileType
      surname
      language
    }
  }
`
export const GET_CLIENT_CONTRACTOR_DETAILS = gql`
  query {
    getMyUserDetails {
      userId
      id
      email
      role
      picture
      name
      firstName
      profileType
      surname
      language
    }
  }
`

export interface GetMyUserDetailsQueryResponse {
  getMyUserDetails: {
    id: string
    userId: string
    email: string
    role: UserRole
    picture: string
    name: string
    firstName: string
    birthDate: string
    profileType: string
    surname: string
  }
}

export const GET_MY_COMPANY = gql`
  query {
    getMyCompany {
      id
      name
      description
      taxId
      logo
      address
      city
      postalCode
      country
      cityOperate
      phone
      email
      website
      facebook
      instagram
      tiktok
    }
  }
`

export interface GetMyCompanyResponse {
  getMyCompany: CompanyDTO
}

export const GET_MY_CREATED_PROJECTS_ALL = gql`
  query GetMyCreatedProjects {
    getMyCreatedProjects(where: {}) {
      total
      items {
        id
        name
        lastUpdate
        state
        color
      }
    }
  }
`

export interface CreatedProjectOverviewData {
  id: string
  name: string
  lastUpdate: string
  state: ProjectState
  color: string
}

export interface GetMyCreatedProjectsAllQueryResponse {
  getMyCreatedProjects: {
    total: number
    items: CreatedProjectOverviewData[]
  }
}

export interface CreateFeedMutationResponse {
  createFeed: {
    id: string
    title: string
    lastUpdate: string
  }
}

export const CREATE_FEED = gql`
  mutation createFeed(
    $projectId: String!
    $title: String!
    $description: String!
    $uploadedFiles: [String!]!
    $tags: [String!]!
  ) {
    createFeed(
      data: {
        projectId: $projectId
        title: $title
        description: $description
        uploadedFiles: $uploadedFiles
        tags: $tags
      }
    ) {
      id
      title
      lastUpdate
    }
  }
`

export const CREATE_FEED_COMMENT = gql`
  mutation createFeedComment(
    $id: String!
    $comment: String!
    $uploadedFiles: [String!]!
  ) {
    createFeedComment(
      data: { feedId: $id, comment: $comment, uploadedFiles: $uploadedFiles }
    ) {
      id
    }
  }
`

export const CREATE_TASK_COMMENT = gql`
  mutation createTaskComment(
    $id: String!
    $comment: String!
    $uploadedFiles: [String!]!
  ) {
    createTaskComment(
      data: { id: $id, comment: $comment, uploadedFiles: $uploadedFiles }
    ) {
      id
    }
  }
`

export interface FeedComment {
  id: string
  createdAt: string
  comment: string
  project?: ProjectDto
  user: UserDto
  uploadedFiles: UploadedFileDto[]
}

export interface Feed {
  id: string
  title: string
  description: string
  createdAt: string
  uploadedFiles: UploadedFileDto[]
  creator: UserDto
  project: ProjectDto
  comments: FeedComment[]
}

export interface AllFeedsForAllProjects {
  total: number
  items: Feed[]
}
export interface AllFeedsByProjects {
  total: number
  items: Feed[]
}

export interface GetAllFeedsByProjectResponse {
  allFeedsForProject: AllFeedsByProjects
}
export interface AllFeedsForAllProjectsQueryResponse {
  getOverviewFeeds: AllFeedsForAllProjects
}

export const ALL_FEEDS_FOR_ALL_PROJECTS = gql`
  query GetOverviewFeeds($skip: Int!) {
    getOverviewFeeds(where: {}, pagination: { take: 20, skip: $skip }) {
      total
      items {
        id
        type
        creator {
          id
          email
          name
          picture
        }
        assignee {
          id
          email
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
        tags {
          id
          name
        }
        title
        description
        state
        uploadedFiles {
          id
          fileName
          filePath
          filePreview
        }
        dueDate
        createdAt
        lastUpdate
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
  }
`

export interface FavouriteProjectsQueryResponse {
  getMyFavouriteProjects: ProjectDTO[]
}
export const FAVOURITE_PROJECTS = gql`
  query GetMyFavouriteProjects {
    getMyFavouriteProjects {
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
`
