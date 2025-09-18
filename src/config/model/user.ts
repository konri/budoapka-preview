import { UserRole } from '@config/model/userRole'

export interface User {
  id?: string
  email: string
  profileType?: string | null
  gender?: string | null
  picture?: string | null
  role?: UserRole
  name?: string | null
  firstName?: string | null
  surname?: string | null
  language?: string | null
  phone?: string | null
  birthDate?: Date | string | null
  isActive?: boolean
}
