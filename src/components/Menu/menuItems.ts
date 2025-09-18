import MembersIcon from '@assets/icons/membersIcon.svg'
import OverviewIcon from '@assets/icons/overviewIcon.svg'
import ProjectsIcon from '@assets/icons/projectsIcon.svg'
import SettingsIcon from '@assets/icons/settingsIcon.svg'
import { UserRole } from '@config/model/userRole'
import { FunctionComponent, SVGAttributes } from 'react'

export interface MenuItemProps {
  id: string
  Icon: FunctionComponent<SVGAttributes<SVGElement>>
  params?: any
  roles?: UserRole[]
  onClick?: () => void
  isDark?: boolean
  onRedirect?: () => void
}

export const menuItems: MenuItemProps[] = [
  {
    id: 'overview',
    Icon: OverviewIcon,
    roles: [
      UserRole.ADMIN,
      UserRole.OWNER,
      UserRole.COOPERATOR,
      UserRole.CLIENT,
    ],
  },
  {
    id: 'projects',
    Icon: ProjectsIcon,
    roles: [
      UserRole.ADMIN,
      UserRole.OWNER,
      UserRole.COOPERATOR,
      UserRole.CLIENT,
    ],
  },
  { id: 'members', Icon: MembersIcon, roles: [UserRole.ADMIN, UserRole.OWNER] },
  {
    id: 'settings',
    Icon: SettingsIcon,
    roles: [
      UserRole.ADMIN,
      UserRole.OWNER,
      UserRole.COOPERATOR,
      UserRole.CLIENT,
    ],
  },
]
