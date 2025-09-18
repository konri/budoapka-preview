import api from '@/services'

export const changePassword = async (
  email: string,
  password: string,
  newPassword: string,
): Promise<string> => {
  const request = { email: email.toLowerCase().trim(), password, newPassword }
  const response = await api.post<string>(
    'authorization/change-password',
    request,
  )

  return response.data
}
