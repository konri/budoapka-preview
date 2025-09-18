import axios, { InternalAxiosRequestConfig } from 'axios'
import * as SecureStore from 'expo-secure-store'
import { Config } from '@config/appConfig'

const instance = axios.create({
  baseURL: Config.API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

instance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const accessToken = await SecureStore.getItemAsync(Config.TOKEN_KEY)

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }

    return config
  },
  (error) => {
    void Promise.reject(error)
  },
)

export default instance
