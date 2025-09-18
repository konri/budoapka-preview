import { UploadedFileDto, UserDto } from '@/apollo/shared/model'
import { gql } from '@apollo/client'

export interface CompanyDTO {
  id: string
  companyOwner?: { id: string; user: UserDto }
  name: string
  description: string
  taxId: string | null
  logo: UploadedFileDto | null
  slug: string
  portfolio: UploadedFileDto[] | null
  address: string
  city: string
  postalCode: string | null
  country: string
  cityOperate: string[]
  phone: string | null
  email: string | null
  website: string | null
  facebook: string | null
  instagram: string | null
  tiktok: string | null
}

export interface GetCompanyDetailsResponse {
  getMyCompany: CompanyDTO
}
export const GET_COMPANY_DETAILS = gql`
  query {
    getMyCompany {
      name
      description
      taxId
      logo {
        id
        filePreview
        filePath
      }
      address
      portfolio {
        id
        filePreview
        filePath
        fileName
      }
      slug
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

export const UPDATE_COMPANY = gql`
  mutation UpdateCompany(
    $name: String!
    $description: String!
    $taxId: String
    $logoId: String
    $address: String!
    $city: String!
    $postalCode: String
    $country: String!
    $cityOperate: [String!]
    $portfolio: [String!]
    $phone: String
    $slug: String
    $email: String
    $website: String
    $facebook: String
    $instagram: String
    $tiktok: String
  ) {
    updateCompany(
      data: {
        name: $name
        description: $description
        slug: $slug
        portfolio: $portfolio
        taxId: $taxId
        logoId: $logoId
        address: $address
        city: $city
        postalCode: $postalCode
        country: $country
        cityOperate: $cityOperate
        phone: $phone
        email: $email
        website: $website
        facebook: $facebook
        instagram: $instagram
        tiktok: $tiktok
      }
    ) {
      name
      description
      taxId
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
