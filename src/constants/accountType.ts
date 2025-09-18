import { ImageRequireSource } from 'react-native'

export const accountTypeIds: string[] = ['client', 'owner', 'contractor']

export const accountTypeImages: { [key: string]: ImageRequireSource } = {
  client: require('@assets/img/client.webp'),
  owner: require('@assets/img/owner.webp'),
  contractor: require('@assets/img/contractor.webp'),
}
