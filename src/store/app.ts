import { create } from 'zustand'

interface AppStoreState {
  isQRModalOpen: boolean
  isQRScannerOpen: boolean
  isCameraOpen: boolean
  isOverviewImageLoaded: boolean
  shouldShowLoginAnimation: boolean
  addMemberAccountId: string
  setIsQRModalOpen: (isOpen: boolean) => void
  setIsQRScannerOpen: (
    isOpen: boolean,
    additionalCallbackOnQRScanned?: () => void,
  ) => void
  setIsCameraOpen: (
    isCameraOpen: boolean,
    additionalCallbackOnPhotoDone?: () => void,
  ) => void
  setIsOverviewImageLoaded: (isLoaded: boolean) => void
  setAddMemberAccountId: (value: string) => void
  additionalCallbackOnQRScanned: () => void
  additionalCallbackOnPhotoDone: () => void
  setShouldShowLoginAnimation: (shouldShowLoginAnimation: boolean) => void
}

export const useAppStore = create<AppStoreState>()((set) => ({
  isQRModalOpen: false,
  isQRScannerOpen: false,
  isCameraOpen: false,
  isOverviewImageLoaded: false,
  addMemberAccountId: '',
  shouldShowLoginAnimation: false,
  setShouldShowLoginAnimation: (shouldShowLoginAnimation) =>
    set((state) => ({ ...state, shouldShowLoginAnimation })),
  setIsQRModalOpen: (isOpen) =>
    set((state: AppStoreState) => ({ ...state, isQRModalOpen: isOpen })),
  setIsQRScannerOpen: (isOpen, additionalCallbackOnQRScanned) =>
    set((state: AppStoreState) => ({
      ...state,
      isQRScannerOpen: isOpen,
      additionalCallbackOnQRScanned,
    })),
  setIsCameraOpen: (isCameraOpen, additionalCallbackOnPhotoDone) =>
    set((state: AppStoreState) => ({
      ...state,
      isCameraOpen,
      additionalCallbackOnPhotoDone,
    })),
  setIsOverviewImageLoaded: (isLoaded) =>
    set((state: AppStoreState) => ({
      ...state,
      isOverviewImageLoaded: isLoaded,
    })),
  setAddMemberAccountId: (addMemberAccountId: string) =>
    set((state: AppStoreState) => ({ ...state, addMemberAccountId })),
  additionalCallbackOnQRScanned: () => {},
  additionalCallbackOnPhotoDone: () => {},
}))
