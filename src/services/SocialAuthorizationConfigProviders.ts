import { Config } from '@config/appConfig'

export interface SocialAuthorizationConfigProviders {
  facebookUrl: string
  googleUrl: string
  appleUrl: string
  redirectUrlWithToken: string
}
export const socialAuthorizationConfigProviders: SocialAuthorizationConfigProviders =
  {
    facebookUrl: `${Config.API_URL}/authorization/login/facebook`,
    googleUrl: `${Config.API_URL}/authorization/login/google`,
    appleUrl: `${Config.API_URL}/authorization/login/apple`,
    redirectUrlWithToken: 'houstrac',
  }

export enum AuthorizationType {
  facebook = 'facebook',
  google = 'google',
}
