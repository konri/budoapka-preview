import { UserRole } from '@config/model/userRole'
import { GET_MY_UNREAD_NOTIFICATIONS_COUNT } from "@/apollo/queries/notifications.schema";

export enum OverviewProjectHeaderMenuItems {
  PROJECTS = 'projects',
  OVERVIEW = 'overview',
  NOTIFICATIONS = 'notifications',
}

export const overviewMenuItems = [
  {
    slug: OverviewProjectHeaderMenuItems.PROJECTS,
    name: 'Overview.HeaderMenu.projects',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: OverviewProjectHeaderMenuItems.OVERVIEW,
    name: 'Overview.HeaderMenu.panel',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: OverviewProjectHeaderMenuItems.NOTIFICATIONS,
    name: 'Overview.HeaderMenu.notifications',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
    notificationQuery: GET_MY_UNREAD_NOTIFICATIONS_COUNT,
  },
]
