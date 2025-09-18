import { create } from 'zustand'

export interface SelectedFileState {
  id?: string
  name: string
  uri: string
}

interface UploadFilesData {
  selectedFiles: SelectedFileState[]
}
interface UploadFilesActions {
  addFiles: (selectedFiles: SelectedFileState[]) => void
  setSingleFileId: (uri: string, id: string) => void
  removeSelectedFile: (id: string) => void
  clearStore: () => void
}

const initialState: UploadFilesData = {
  selectedFiles: [],
}

type UploadFilesState = UploadFilesData & UploadFilesActions

export const useUploadFilesStore = create<UploadFilesState>()((set) => ({
  ...initialState,
  addFiles: (selectedFiles) =>
    set((state) => ({
      ...state,
      selectedFiles: [...state.selectedFiles, ...selectedFiles],
    })),
  setSingleFileId: (uri, id) =>
    set((state) => {
      const newSelectedFiles = state.selectedFiles.map((selectedFile) =>
        selectedFile.uri === uri ? { ...selectedFile, id } : selectedFile,
      )

      return { ...state, selectedFiles: newSelectedFiles }
    }),
  removeSelectedFile: (id) =>
    set((state) => ({
      ...state,
      selectedFiles: state.selectedFiles.filter((file) => file.uri !== id),
    })),
  clearStore: () => set(initialState),
}))
