import api from '@/services'

export interface RegisterResponse {
  message: string
}

export interface RegisterError {
  err: {
    status: number
    message: string
  }
}

export const register = async (
  email: string,
  password: string,
  firstName: string,
  surname: string,
  language: string,
): Promise<RegisterResponse> => {
  const request = {
    email: email.toLowerCase().trim(),
    password,
    firstName,
    surname,
    language: language.toUpperCase(),
  }

  const response = await api.post<RegisterResponse>(
    'authorization/signup',
    request,
  )

  return response.data
}
