import React, {
  useCallback,
  createContext,
  memo,
  useContext,
  useRef,
} from 'react'

type ActionCallback = () => void
type ActionCallbacks = {
  [key: string]: ActionCallback
}

export enum Action {
  NOTIFICATION_AMOUNT_UPDATED = 'notificationAmountUpdated',
}

type ActionServiceContextType = {
  // Generic action callback system
  setActionCallback: (action: string, callback: ActionCallback) => void
  clearActionCallback: (action: string) => void
  executeAction: (action: string, ...args: any[]) => void
}

const ActionServiceContext = createContext<ActionServiceContextType>({
  setActionCallback: () => {
    throw new Error('setActionCallback() not implemented')
  },
  clearActionCallback: () => {
    throw new Error('clearActionCallback() not implemented')
  },
  executeAction: () => {
    throw new Error('executeAction() not implemented')
  },
})

const ActionServiceProvider = memo(
  ({ children }: { children: React.ReactNode }) => {
    const actionCallbacksRef = useRef<ActionCallbacks>({})

    const setActionCallback = useCallback((action: string, callback: ActionCallback) => {
      actionCallbacksRef.current[action] = callback
    }, [])

    const clearActionCallback = useCallback((action: string) => {
      delete actionCallbacksRef.current[action]
    }, [])

    const executeAction = useCallback((action: string, ...args: any[]) => {
      if (actionCallbacksRef.current[action]) {
        actionCallbacksRef.current[action]()
      }
    }, [])

    return (
      <ActionServiceContext.Provider
        value={{
          setActionCallback,
          clearActionCallback,
          executeAction,
        }}
      >
        {children}
      </ActionServiceContext.Provider>
    )
  },
)

export const useActionServiceContext = () => {
  const { 
    setActionCallback,
    clearActionCallback,
    executeAction,
  } = useContext(ActionServiceContext)
  
  return {
    setActionCallback,
    clearActionCallback,
    executeAction,
  }
}

export default ActionServiceProvider
