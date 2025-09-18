import { UserRole } from '@config/model/userRole'


export enum SettingsHeaderMenuItems {
  EDIT_PROFILE = 'editProfile',
  CHANGE_PASSWORD = 'changePassword',
  SUBSCRIPTION = 'subscription',
  ACTIVE_VOUCHER = 'activeVoucher',
  SHARE = 'share',
  CONTACT_WITH_US = 'contactWithUs',
  NOTIFICATIONS = 'notifications',
  LANGUAGE = 'language',
  ABOUT_US = 'aboutUs',
  LOGOUT = 'logout'
}

export const settingsMenuItems = [
  {
    slug: SettingsHeaderMenuItems.EDIT_PROFILE,
    name: 'Settings.editProfile',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.CHANGE_PASSWORD,
    name: 'Settings.changePassword',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.SUBSCRIPTION,
    name: 'Settings.subscription',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.ACTIVE_VOUCHER,
    name: 'Settings.voucher',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.SHARE,
    name: 'Settings.shareApp',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.CONTACT_WITH_US,
    name: 'Settings.contactUs',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.NOTIFICATIONS,
    name: 'Settings.notifications',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.LANGUAGE,
    name: 'Settings.language',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.ABOUT_US,
    name: 'Settings.about',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
  {
    slug: SettingsHeaderMenuItems.LOGOUT,
    name: 'Settings.logout',
    roles: [UserRole.CLIENT, UserRole.OWNER, UserRole.COOPERATOR],
  },
]
