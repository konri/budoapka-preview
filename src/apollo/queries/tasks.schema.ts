import { gql } from '@apollo/client'
import { ProjectDto, UploadedFileDto, UserDto } from '@/apollo/shared/model'
import { TagDTO } from '@/apollo/queries/tags.scehma'
import { FeedComment } from '@/apollo/queries/overview.schema'
import { TaskState } from '@config/model/taskState'

export interface TaskDto {
  id: string
  creator: UserDto
  assignee?: UserDto
  project: ProjectDto
  tags: TagDTO[]
  title: string
  description?: string
  state: TaskState
  uploadedFiles: UploadedFileDto[]
  dueDate: string
  createdAt: string
  lastUpdate: string
  isExpired?: boolean
  isCompanyExpired?: boolean
  comments: FeedComment[]
}

export interface GetAllTasks {
  total: number
  items: TaskDto[]
}

export interface GetAllTasksQueryResponse {
  getAllTasks: GetAllTasks
}

export const GET_ALL_TASKS = gql`
  query GetAllTasks(
    $projectId: String!
    $search: String
    $assigneeIds: [String!]
    $tags: [String!]
    $status: TaskProgress
    $fromDate: DateTime
    $toDate: DateTime
    $fromDueDate: DateTime
    $toDueDate: DateTime
    $skip: Int
  ) {
    getAllTasks(
      where: {
        projectId: $projectId
        search: $search
        assigneeIds: $assigneeIds
        tags: $tags
        status: $status
        fromDate: $fromDate
        toDate: $toDate
        fromDueDate: $fromDueDate
        toDueDate: $toDueDate
      }
      pagination: {
        take: 25
        skip: $skip
        sort: { field: "createdAt", order: desc }
      }
    ) {
      total
      items {
        id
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
        isExpired
        isCompanyExpired
        uploadedFiles {
          id
          fileName
          filePath
          filePreview
        }
        dueDate
        createdAt
        lastUpdate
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
export interface GetTaskByIdQueryResponse {
  getTaskById: TaskDto
}

export const GET_TASK_BY_ID = gql`
  query getTaskById($id: String!) {
    getTaskById(id: $id) {
      id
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

export interface GetAllMembersByProjectResponse {
  getAllMembersOfProject: UserDto[]
}

export const GET_ALL_MEMBERS_BY_PROJECT = gql`
  query GetAllMembersOfProject($projectId: String!) {
    getAllMembersOfProject(projectId: $projectId) {
      id
      userId
      name
      email
      picture
      role
    }
  }
`

export const CREATE_TASK = gql`
  mutation CreateTask(
    $projectId: String!
    $title: String!
    $description: String!
    $uploadedFiles: [String!]!
    $tags: [String!]!
    $assigneeId: String
    $dueDate: DateTime
    $state: TaskProgress!
  ) {
    createTask(
      data: {
        projectId: $projectId
        title: $title
        description: $description
        uploadedFiles: $uploadedFiles
        tags: $tags
        assigneeId: $assigneeId
        dueDate: $dueDate
        state: $state
      }
    ) {
      id
      title
    }
  }
`

export const UPDATE_TASK = gql`
  mutation UpdateTask(
    $id: String!
    $assigneeId: String
    $title: String!
    $description: String!
    $uploadedFiles: [String!]!
    $dueDate: DateTime
    $state: TaskProgress!
    $tags: [String!]!
  ) {
    updateTask(
      data: {
        id: $id
        title: $title
        description: $description
        uploadedFiles: $uploadedFiles
        tags: $tags
        assigneeId: $assigneeId
        dueDate: $dueDate
        state: $state
      }
    ) {
      id
      title
    }
  }
`
