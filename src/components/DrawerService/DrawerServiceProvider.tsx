import React, {
  useCallback,
  createContext,
  memo,
  useContext,
  useState,
} from 'react'

type DrawerServiceContextType = {
  drawerOpen: boolean
  toggleDrawer: () => void
  setDrawerOpen: (open: boolean) => void
}

const DrawerServiceContext = createContext<DrawerServiceContextType>({
  drawerOpen: true,

  toggleDrawer: () => {
    throw new Error('toggleDrawer() not implemented')
  },
  setDrawerOpen: (open: boolean) => {
    throw new Error('setDrawerOpen() not implemented')
  },
})

const DrawerServiceProvider = memo(
  ({ children }: { children: React.ReactNode }) => {
    const [drawerOpen, setDrawerOpen] = useState<boolean>(true)
    const toggleDrawer = useCallback(() => {
      setDrawerOpen((prev) => !prev)
    }, [drawerOpen, setDrawerOpen])
    return (
      <DrawerServiceContext.Provider
        value={{
          drawerOpen,
          toggleDrawer,
          setDrawerOpen,
        }}
      >
        {children}
      </DrawerServiceContext.Provider>
    )
  },
)

export const useDrawerServiceContext = () => {
  const { drawerOpen, toggleDrawer, setDrawerOpen } =
    useContext(DrawerServiceContext)
  return {
    drawerOpen,
    toggleDrawer,
    setDrawerOpen,
  }
}

export default DrawerServiceProvider
