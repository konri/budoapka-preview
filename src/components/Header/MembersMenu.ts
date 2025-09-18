import { UserRole } from '@config/model/userRole'


export enum MembersHeaderMenuItems {
  ADD = 'ADD',
}

export const membersMenuItems = [
  {
    slug: MembersHeaderMenuItems.ADD,
    name: 'Members.HeaderMenu.add',
    roles: [UserRole.OWNER],
  },
]
