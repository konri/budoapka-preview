import api from '@/services'

export const forgotPassword = async (email: string): Promise<string> => {
  const request = { email: email.toLowerCase().trim() }
  const response = await api.post<string>('authorization/forgot', request)

  return response.data
}
