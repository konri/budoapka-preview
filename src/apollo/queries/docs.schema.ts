import { gql } from '@apollo/client'

import { TagDTO } from '@/apollo/queries/tags.scehma'
import { ProjectDto, UploadedFileDto, UserDto } from '@/apollo/shared/model'

/**
 * FOLDERS
 */
export interface FolderFileDto {
  id: string
  name: string
  users: UserDto[]
  createdAt: string
}

export interface GetAllAccessibleFolders {
  total: number
  items: FolderFileDto[]
}

export interface GetAccessibleFoldersQueryResponse {
  getAccessibleFolders: GetAllAccessibleFolders
}

export const GET_ALL_FOLDER_FILES = gql`
  query GetAccessibleFolders($projectId: String!, $search: String, $skip: Int) {
    getAccessibleFolders(
      where: { projectId: $projectId, search: $search }
      pagination: { take: 25, skip: $skip, sort: { field: "createdAt", order: desc } }
    ) {
      total
      items {
        id
        name
        users {
          id
          picture
          name
        }
        createdAt
      }
    }
  }
`

export interface GetFolderByIdQueryResponse {
  getFolderById: FolderFileDto
}

export const GET_FOLDER_FILE_BY_ID = gql`
  query GetFolderById($id: String!) {
    getFolderById(id: $id) {
      id
      name
      users {
        id
        picture
        name
      }
      createdAt
    }
  }
`

export const CREATE_FOLDER_FILE = gql`
  mutation CreateFolder($projectId: String!, $name: String!, $userIds: [String!]!) {
    createFolder(data: { projectId: $projectId, name: $name, userIds: $userIds }) {
      id
    }
  }
`

export const UPDATE_FOLDER_FILE = gql`
  mutation UpdateFolder($id: String!, $name: String!, $userIds: [String!]!) {
    updateFolder(id: $id, data: { id: $id, name: $name, userIds: $userIds }) {
      id
    }
  }
`

/**
 * FILES
 */

export enum FileType {
  IMAGE = 'IMAGE',
  PDF = 'PDF',
  VIDEO = 'VIDEO',
  OTHER = 'OTHER',
}

export interface FileDto {
  id: string
  creator: UserDto
  project: ProjectDto
  title: string
  description?: string
  uploadedFiles: UploadedFileDto[]
  tags: TagDTO[]
  fileTypes: FileType[]
  createdAt: string
}

export interface GetAllFiles {
  total: number
  items: FileDto[]
}

export interface GetAllFilesQueryResponse {
  getAllFiles: GetAllFiles
}

export const GET_ALL_FILES = gql`
  query GetAllFiles(
    $projectId: String!
    $folderId: String!
    $search: String
    $tags: [String!]
    $fromDate: DateTime
    $toDate: DateTime
    $fileType: FileType
    $skip: Int
  ) {
    getAllFiles(
      where: {
        projectId: $projectId
        folderId: $folderId
        search: $search
        tags: $tags
        fromDate: $fromDate
        toDate: $toDate
        fileType: $fileType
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
        tags {
          id
          name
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
        createdAt
      }
    }
  }
`
export interface GetFileByIdQueryResponse {
  getFileById: FileDto
}

export const GET_FILE_BY_ID = gql`
  query GetFileById($id: String!) {
    getFileById(id: $id) {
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
      tags {
        id
        name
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
      createdAt
    }
  }
`

export const CREATE_FILE = gql`
  mutation createFile(
    $projectId: String!
    $folderId: String!
    $title: String!
    $uploadedFiles: [String!]!
    $tags: [String!]!
  ) {
    createFile(
      data: {
        projectId: $projectId
        folderId: $folderId
        title: $title
        uploadedFiles: $uploadedFiles
        tags: $tags
      }
    ) {
      id
      title
    }
  }
`
