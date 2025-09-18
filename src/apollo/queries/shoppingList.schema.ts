import { gql } from '@apollo/client'
import { UploadedFileDto, UserDto } from '@/apollo/shared/model'
import { TagDTO } from '@/apollo/queries/tags.scehma'
import { FeedComment } from '@/apollo/queries/overview.schema'
import {ProjectDTO} from "@/apollo/queries/projects.schema";

export interface ShoppingItemDTO {
  id: string
  user: UserDto
  project: ProjectDTO
  name: string
  price: number
  quantity: number
  link: string
  description: string
  promotion: string
  isPurchased: boolean
  tags: TagDTO[]
  thumbnailUrl?: string
  thumbnailFile?: UploadedFileDto
  comments: FeedComment[]
  isExpired?: boolean
  isCompanyExpired?: boolean
  createdAt: Date
}

export const CREATE_SHOPPING_ITEM = gql`
  mutation CreateShopingItem(
    $projectId: String!
    $name: String!
    $price: Float!
    $quantity: Int!
    $link: String!
    $description: String!
    $promotion: String!
    $isPurchased: Boolean
    $tags: [String!]!
    $thumbnailUrl: String
    $thumbnailFileId: String
  ) {
    createShopingItem(
      data: {
        projectId: $projectId
        name: $name
        price: $price
        quantity: $quantity
        link: $link
        description: $description
        promotion: $promotion
        isPurchased: $isPurchased
        tags: $tags
        thumbnailUrl: $thumbnailUrl
        thumbnailFileId: $thumbnailFileId
      }
    ) {
      id
      name
    }
  }
`

export const UPDATE_SHOPPING_ITEM = gql`
  mutation UpdateShopingItem(
    $id: String!
    $name: String!
    $price: Float!
    $quantity: Int!
    $link: String!
    $description: String!
    $promotion: String!
    $isPurchased: Boolean
    $tags: [String!]!
    $thumbnailUrl: String
    $thumbnailFileId: String
  ) {
    updateShopingItem(
      data: {
        shopingItemId: $id
        name: $name
        price: $price
        quantity: $quantity
        link: $link
        description: $description
        promotion: $promotion
        isPurchased: $isPurchased
        tags: $tags
        thumbnailUrl: $thumbnailUrl
        thumbnailFileId: $thumbnailFileId
      }
    ) {
      id
      name
    }
  }
`

export const MAKE_SHOPPING_ITEM_PURCHASED = gql`
  mutation MakeShopingItemPurchased($id: String!) {
    makeShopingItemPurchased(id: $id) {
      id
      name
    }
  }
`

export const REMOVE_SHOPPING_ITEM = gql`
  mutation RemoveShopingItem($id: String!) {
    removeShopingItem(id: $id) {
      id
      name
    }
  }
`
export const GET_SHOPPING_ITEM_BY_ID = gql`
  query GetShoppingItemPerId($id: String!) {
    getShoppingItemPerId(id: $id) {
        id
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
        name
        price
        quantity
        link
        description
        promotion
        isPurchased
        thumbnailUrl
        tags {
          id
          name
        }
        thumbnailFile {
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
        isExpired
        isCompanyExpired
        createdAt
      
    }
  }
`

export const CREATE_SHOPPING_ITEM_COMMENT = gql`
  mutation CreateShopingItemComment(
    $id: String!
    $comment: String!
    $uploadedFiles: [String!]!
  ) {
    createShopingItemComment(
      data: {
        shopingItemId: $id
        comment: $comment
        uploadedFiles: $uploadedFiles
      }
    ) {
      id
      comment
      user {
        id
        name
        picture
      }
      uploadedFiles {
        id
        filePath
        fileName
        filePreview
      }
      createdAt
    }
  }
`

export interface AllGetShoppingListPerProject {
  total: number
  items: ShoppingItemDTO[]
}

export interface GetShoppingItemPerIdResponse {
  getShoppingItemPerId: ShoppingItemDTO
}

export interface GetShoppingListPerProjectResponse {
  getShopingListPerProject: AllGetShoppingListPerProject
}

export const GET_SHOPPING_LIST_PER_PROJECT = gql`
  query GetShopingListPerProject(
    $projectId: String!
    $search: String
    $tags: [String!]
    $fromDate: DateTime
    $toDate: DateTime
    $skip: Int
  ) {
    getShopingListPerProject(
      where: {
        projectId: $projectId
        search: $search
        tags: $tags
        fromDate: $fromDate
        toDate: $toDate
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
        name
        price
        quantity
        link
        description
        promotion
        isPurchased
        thumbnailUrl
        tags {
          id
          name
        }
        thumbnailFile {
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
        isExpired
        isCompanyExpired
        createdAt
      }
    }
  }
`
