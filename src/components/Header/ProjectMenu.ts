import { UserRole } from '@config/model/userRole'
import { GET_MY_UNREAD_NOTIFICATIONS_COUNT } from "@/apollo/queries/notifications.schema";

export enum ProjectHeaderMenuItems {
  JOURNAL = 'journal',
  MY_TASKS = 'myTasks',
  TASKS = 'tasks',
  DOCS = 'docs',
  SHOPPING_LIST = 'shoppingList',
  NOTIFICATION = 'notification',
  REVIEWS = 'reviews',
  SHARE_LINKS = 'shareLinks',
  INVITATIONS = 'invitations',
  CLIENT_REQUESTS = 'clientRequests',
  EXPENSES = 'expenses',
  MEMBERS = 'members',
  DETAILS = 'details',
}

export const projectMenuItems = [
  {
    slug: ProjectHeaderMenuItems.JOURNAL,
    name: 'Project.HeaderMenu.journal',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.CLIENT_REQUESTS,
    name: 'Project.HeaderMenu.clientRequests',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.EXPENSES,
    name: 'Project.HeaderMenu.expenses',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.MY_TASKS,
    name: 'Project.HeaderMenu.myTasks',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.TASKS,
    name: 'Project.HeaderMenu.tasks',
    roles: [UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.DOCS,
    name: 'Project.HeaderMenu.docs',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.SHOPPING_LIST,
    name: 'Project.HeaderMenu.shoppingList',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: ProjectHeaderMenuItems.NOTIFICATION,
    name: 'Project.HeaderMenu.notifications',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
    notificationQuery: GET_MY_UNREAD_NOTIFICATIONS_COUNT,
  },
  {
    slug: ProjectHeaderMenuItems.REVIEWS,
    name: 'Project.HeaderMenu.reviews',
    roles: [UserRole.CLIENT, UserRole.OWNER],
  },
  {
    slug: ProjectHeaderMenuItems.MEMBERS,
    name: 'Project.HeaderMenu.members',
    roles: [UserRole.OWNER],
  },
  {
    slug: ProjectHeaderMenuItems.SHARE_LINKS,
    name: 'Project.HeaderMenu.shareLinks',
    roles: [UserRole.OWNER],
  },
  {
    slug: ProjectHeaderMenuItems.INVITATIONS,
    name: 'Project.HeaderMenu.invitations',
    roles: [UserRole.OWNER],
  },
  {
    slug: ProjectHeaderMenuItems.DETAILS,
    name: 'Project.HeaderMenu.details',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
]
