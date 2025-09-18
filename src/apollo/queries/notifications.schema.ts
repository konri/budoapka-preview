import { gql } from '@apollo/client'

import { ProjectDTO } from '@/apollo/queries/projects.schema'
import { UserDto } from '@/apollo/shared/model'

export interface NotificationDto {
  id: string
  title: string
  body: string
  image: string
  additionalParams: string
  isRead: boolean
  project?: ProjectDTO
  creator?: UserDto
  createdAt: Date
}

export interface GetNotificationList {
  total: number
  items: NotificationDto[]
}

export interface GetNotificationListQueryResponse {
  getNotificationList: GetNotificationList
}

export const GET_MY_NOTIFICATIONS = gql`
  query GetNotificationList($projectId: String, $skip: Int) {
    getNotificationList(
      projectId: $projectId
      pagination: { take: 50, skip: $skip, sort: { field: "createdAt", order: desc } }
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
        }
        title
        body
        image
        additionalParams
        isRead
        createdAt
      }
    }
  }
`
export interface GetNotificationListCount {
  count: number
}

export interface GetNotificationListCountQueryResponse {
  unreadNotificationCount: GetNotificationListCount
}

export const GET_MY_UNREAD_NOTIFICATIONS_COUNT = gql`
  query UnreadNotificationCount($projectId: String) {
    unreadNotificationCount(projectId: $projectId) {
      count
    }
  }
`

export const MARK_AS_READ_NOTIFICATION = gql`
  mutation markAsReadNotification($id: String!) {
    markAsReadNotification(id: $id) {
      id
      title
    }
  }
`
export const MARK_AS_READ_ALL_NOTIFICATION = gql`
  mutation markAsReadAllNotification($id: String) {
    markAsReadAllNotification(projectId: $id) {
        count
    }
  }
`

export const REMOVE_NOTIFICATION_TOKEN = gql`
  mutation RemoveNotificationToken($token: String!) {
    removeNotificationToken(token: $token) {
      id
    }
  }
`
