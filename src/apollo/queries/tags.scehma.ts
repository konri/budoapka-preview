import { gql } from '@apollo/client'

export interface TagDTO {
  id: string
  name: string
}

export interface GetTagsQueryResponse {
  getTags: TagDTO[]
}

export const GET_TAGS = gql`
  query GetTags($projectId: String!) {
    getTags(projectId: $projectId) {
      id
      name
    }
  }
`

export const CREATE_TAG = gql`
  mutation createFile($projectId: String!, $name: String!) {
    createTag(data: { name: $name, projectId: $projectId }) {
      id
      name
    }
  }
`
