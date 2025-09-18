import {UserRole} from "@config/model/userRole";
import { TaskDto } from "@/apollo/queries/tasks.schema";
import { CompanyDTO } from "@/apollo/queries/company.schema";

export interface PageableResponse<TItem> {
  items: TItem[]
  total: number
}

export interface UserDto {
  id?: string
  userId?: string
  name: string
  email?: string
  picture: string
  role?: UserRole
  assignedTasks?: TaskDto[]
}

export interface ProjectDto {
  id: string
  name: string
  color: string
  company: CompanyDTO
}

export interface UploadedFileDto {
  id?: string
  fileName: string
  filePath: string
  filePreview?: string
}

