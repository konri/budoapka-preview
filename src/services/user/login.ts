import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'
import { Token } from '@config/model/token'
import api from '@/services'
import { Router } from 'expo-router'
import { User } from '@config/model/user'

export interface LoginResponse {
  token: Token
  user: User
}

export const login = async (
  email: string,
  password: string,
): Promise<LoginResponse> => {
  const request = { email: email.toLowerCase().trim(), password }
  const response = await api.post<LoginResponse>('authorization/login', request)

  await SecureStore.setItemAsync(
    Config.TOKEN_KEY,
    response.data.token.access_token,
  )

  return response.data
}

export const logout = (router: Router) => {
  SecureStore.setItem(Config.TOKEN_KEY, '')
  router.replace('/')
}
