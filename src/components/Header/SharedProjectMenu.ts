export enum SharedProjectHeaderMenuItems {
  JOURNAL = 'journal',
  SHOPPING_LIST = 'shoppingList',
}

export const sharedProjectMenuItems = [
  {
    slug: SharedProjectHeaderMenuItems.JOURNAL,
    name: 'Project.HeaderMenu.journal',
    roles: true,
  },
  {
    slug: SharedProjectHeaderMenuItems.SHOPPING_LIST,
    name: 'Project.HeaderMenu.shoppingList',
    roles: true,
  },
]
