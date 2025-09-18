import { create } from 'zustand'
import { User } from '@config/model/user'
import { UserRole } from '@config/model/userRole'

interface UserData extends User {
  userId: string
}

interface UserActions {
  setUser: (userData: User) => void
  updateUserData: (userData: Partial<User>) => void
  setUserIds: (ids: { id: string; userId: string }) => void
  setUserRole: (role: UserRole) => void
  setLanguage: (language: string) => void
  clearStore: () => void
}

const initialState: UserData = {
  id: '',
  userId: '',
  email: '',
  picture: '',
  role: UserRole.NEW_USER,
  name: '',
  firstName: '',
  profileType: '',
  surname: '',
  language: '',
  phone: '',
  birthDate: '',
}

type UserState = UserData & UserActions

export const useUserStore = create<UserState>()((set) => ({
  ...initialState,
  setUser: (user: User) => set((state: UserState) => ({ ...state, ...user })),
  updateUserData: (user: Partial<User>) =>
    set((state: UserState) => ({ ...state, ...user })),
  setUserIds: ({ id, userId }: { id: string; userId: string }) =>
    set((state: UserState) => ({
      ...state,
      id,
      userId,
    })),
  setUserRole: (role: UserRole) =>
    set((state: UserState) => ({ ...state, role })),
  setLanguage: (language: string) =>
    set((state: UserState) => ({ ...state, language })),
  clearStore: () => set(initialState),
}))
