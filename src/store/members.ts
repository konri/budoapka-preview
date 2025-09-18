import { create } from 'zustand'

interface MembersData {
  cooperatorIds: string[]
  fetchCooperators: () => void
}
interface MembersActions {
  setCooperatorIds: (ids: string[]) => void
  clearStore: () => void
  setFetchCooperators: (callback: () => void) => void
}

const initialState: MembersData = {
  cooperatorIds: [],
  fetchCooperators: () => {},
}

type MembersState = MembersData & MembersActions

export const useMembersStore = create<MembersState>()((set) => ({
  ...initialState,
  setCooperatorIds: (cooperatorIds: string[]) =>
    set((state) => ({ ...state, cooperatorIds })),
  clearStore: () => set(initialState),
  setFetchCooperators: (fetchCooperators) =>
    set((state) => ({ ...state, fetchCooperators })),
}))
