import React, { useCallback } from 'react'
import { createContext, memo, useContext, useState } from 'react'
import { NotificationType } from '@components/Notifications/NotificationType'
import { RemoteNotificationData } from '@/services/notification'

type NotificationContextType = {
  notificationType: NotificationType | undefined
  notificationId: string | undefined
  notificationData: RemoteNotificationData | undefined

  setNotification: (
    notificationType: NotificationType,
    notificationId: string,
    notificationData: RemoteNotificationData,
  ) => void
}

const NotificationContext = createContext<NotificationContextType>({
  notificationType: undefined,
  notificationId: undefined,
  notificationData: undefined,

  setNotification: () => {
    throw new Error('setHasFiles() not implemented')
  },
})

const NotificationProvider = memo(
  ({ children }: { children: React.ReactNode }) => {
    const [notificationType, setNotificationType] = useState<
      NotificationType | undefined
    >()
    const [notificationData, setNotificationData] = useState<
      RemoteNotificationData | undefined
    >()
    const [notificationId, setNotificationId] = useState<string | undefined>()

    const setNotification = useCallback(
      (
        notificationType: NotificationType,
        notificationId: string,
        notificationData: RemoteNotificationData,
      ) => {
          console.log('pkb734 set notification: ', notificationType, notificationId, notificationData)
        setNotificationData(notificationData)
        setNotificationType(notificationType)
        setNotificationId(notificationId)
      },
      [setNotificationData, setNotificationType, setNotificationId],
    )
    return (
      <NotificationContext.Provider
        value={{
          notificationType,
          notificationId,
          notificationData,
          setNotification,
        }}
      >
        {children}
      </NotificationContext.Provider>
    )
  },
)

export const useNotificationContext = () => {
  const {
    notificationType,
    notificationId,
    notificationData,
    setNotification,
  } = useContext(NotificationContext)
  return {
    notificationType,
    notificationId,
    notificationData,
    setNotification,
  }
}

export default NotificationProvider
