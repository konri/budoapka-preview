import { create } from 'zustand'

interface PdfStoreData {
  fileUri: string
}
interface PdfStoreActions {
  setFileUri: (uri: string) => void
  clearStore: () => void
}

const initialState: PdfStoreData = {
  fileUri: '',
}

type PdfStoreState = PdfStoreData & PdfStoreActions

export const usePdfStore = create<PdfStoreState>()((set) => ({
  ...initialState,
  setFileUri: (fileUri: string) => set((state) => ({ ...state, fileUri })),
  clearStore: () => set(initialState),
}))
