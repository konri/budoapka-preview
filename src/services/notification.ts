import messaging from '@react-native-firebase/messaging'
import * as Notifications from 'expo-notifications'
import { useMutation } from '@apollo/client'
import { SET_TOKEN_TO_USER } from '@/apollo/queries/app.schema'
import { useNotificationContext } from '@components/Notifications/NotificationProvider'
import { NotificationType } from '@components/Notifications/NotificationType'
import { Screens } from '@config/model/screens'
import { useCallback, useEffect } from 'react'
import { useRouter } from 'expo-router'
import { MARK_AS_READ_NOTIFICATION } from '@/apollo/queries/notifications.schema'
import { AppState, Platform } from 'react-native'
import Toast from 'react-native-toast-message'


export interface RemoteNotificationData {
  type: NotificationType
  id?: string
  projectId?: string
  feedId?: string
  commentId?: string
  fileId?: string
  taskId?: string
  notificationId?: string
  shoppingItemId?: string
  reviewId?: string
  clientRequestId?: string
  expenseId?: string
}

export interface NotificationClickContent {
  summaryArgumentCount?: number
  targetContentIdentifier?: string
  threadIdentifier?: string
  attachments?: any[]
  categoryIdentifier?: string
  summaryArgument?: string
  data: RemoteNotificationData
  title: string
  subtitle?: string
  badge?: string
  launchImageName?: string
  sound?: string
  body: string
}

export interface TriggerNotification {
  payload: {
    taskId: string
    projectId: string
    notificationId: string
    aps: {
      alert: {
        title: string
        body: string
      }
    }
    type: string
  }
}

export interface RemoteNotificationRequest {
  content: NotificationClickContent
  trigger: TriggerNotification
}

export interface RemoteNotification {
  messageId: string
  data: RemoteNotificationData
  notification: {
    title: string
    body: string
  }
  from: string
}

const NotificationTypesPerScreen: Record<Screens, NotificationType[]> = {
  [Screens.PROJECTS]: [
    NotificationType.ADD_COOPERATOR_TO_COMPANY,
    NotificationType.DELETE_COOPERATOR_FROM_COMPANY,
    NotificationType.DELETE_COOPERATOR_FROM_MY_COMPANY,
    NotificationType.ADD_TO_PROJECT,
    NotificationType.REMOVE_FROM_PROJECT,
    NotificationType.CREATE_PROJECT_BY_OWNER,
  ],
  [Screens.JOURNAL]: [
    NotificationType.CREATE_FEED_BY_USER,
    NotificationType.CREATE_FEED,
    NotificationType.UPDATE_FEED_BY_USER,
    NotificationType.UPDATE_FEED,
    NotificationType.CREATE_COMMENT_BY_USER,
    NotificationType.CREATE_COMMENT,
  ],
  [Screens.OVERVIEW]: [
    NotificationType.ADD_COOPERATOR_TO_COMPANY,
    NotificationType.DELETE_COOPERATOR_FROM_COMPANY,
    NotificationType.ADD_TO_PROJECT,
    NotificationType.REMOVE_FROM_PROJECT,
    NotificationType.CREATE_PROJECT_BY_OWNER,
    NotificationType.CREATE_FEED_BY_USER,
    NotificationType.CREATE_FEED,
    NotificationType.UPDATE_FEED_BY_USER,
    NotificationType.UPDATE_FEED,
    NotificationType.CREATE_COMMENT_BY_USER,
    NotificationType.CREATE_COMMENT,
    NotificationType.CREATE_TASK_BY_USER,
    NotificationType.CREATE_TASK,
    NotificationType.ASSIGNED_TO_TASK,
    NotificationType.REMOVE_FROM_ASSIGNED,
    NotificationType.UPDATE_TASK_BY_USER,
    NotificationType.UPDATE_TASK,
    NotificationType.REMOVE_TASK_ASSIGNED,
    NotificationType.SET_SUBSCRIPTION,
    NotificationType.CREATE_TASK_COMMENT_BY_USER,
    NotificationType.CREATE_TASK_COMMENT,
    NotificationType.CREATE_FILE_BY_USER,
    NotificationType.CREATE_FILE,
  ],
  [Screens.MEMBERS]: [],
  [Screens.DOCS]: [
    NotificationType.CREATE_FILE_BY_USER,
    NotificationType.CREATE_FILE,
  ],
  [Screens.TASKS]: [
    NotificationType.CREATE_TASK_BY_USER,
    NotificationType.CREATE_TASK,
    NotificationType.ASSIGNED_TO_TASK,
    NotificationType.REMOVE_FROM_ASSIGNED,
    NotificationType.UPDATE_TASK_BY_USER,
    NotificationType.UPDATE_TASK,
    NotificationType.REMOVE_TASK_ASSIGNED,
    NotificationType.SET_SUBSCRIPTION,
    // NotificationType.CREATE_TASK_COMMENT_BY_USER,
    // NotificationType.CREATE_TASK_COMMENT,
  ],
  [Screens.REVIEWS]: [
    NotificationType.REVIEW_CREATED,
    NotificationType.REVIEW_UPDATED,
    NotificationType.REVIEW_COMMENT_CREATED,
    NotificationType.REVIEW_COMMENT_UPDATED,
  ],
  [Screens.SHOPPINT_LIST]: [
    NotificationType.SHOPPING_LIST_ITEM_CREATED,
    NotificationType.SHOPPING_LIST_ITEM_UPDATED,
    NotificationType.SHOPPING_LIST_ITEM_DELETED,
    NotificationType.SHOPPING_LIST_ITEM_PURCHASED,
    NotificationType.SHOPPING_LIST_ITEM_ADD_COMMENT,
  ],
  [Screens.CLIENT_REQUESTS]: [
    NotificationType.CLIENT_REQUEST_CREATED,
    NotificationType.CLIENT_REQUEST_COMMENT_CREATED,
  ],
  [Screens.EXPENSES]: [
    NotificationType.EXPENSE_CREATED,
    NotificationType.EXPENSE_ACCEPTED,
    NotificationType.EXPENSE_REJECTED,
    NotificationType.EXPENSE_COMMENT_CREATED,
  ],
}

export const NotificationTypeToScreen: Record<NotificationType, Screens> = {
  [NotificationType.ADD_COOPERATOR_TO_COMPANY]: Screens.PROJECTS,
  [NotificationType.DELETE_COOPERATOR_FROM_COMPANY]: Screens.PROJECTS,
  [NotificationType.ADD_TO_PROJECT]: Screens.PROJECTS,
  [NotificationType.REMOVE_FROM_PROJECT]: Screens.PROJECTS,
  [NotificationType.CREATE_PROJECT_BY_OWNER]: Screens.PROJECTS,
  [NotificationType.CREATE_FEED_BY_USER]: Screens.JOURNAL,
  [NotificationType.CREATE_FEED]: Screens.JOURNAL,
  [NotificationType.UPDATE_FEED_BY_USER]: Screens.JOURNAL,
  [NotificationType.UPDATE_FEED]: Screens.JOURNAL,
  [NotificationType.CREATE_COMMENT_BY_USER]: Screens.JOURNAL,
  [NotificationType.CREATE_COMMENT]: Screens.JOURNAL,
  [NotificationType.CREATE_TASK_BY_USER]: Screens.TASKS,
  [NotificationType.CREATE_TASK]: Screens.TASKS,
  [NotificationType.ASSIGNED_TO_TASK]: Screens.TASKS,
  [NotificationType.REMOVE_FROM_ASSIGNED]: Screens.TASKS,
  [NotificationType.UPDATE_TASK_BY_USER]: Screens.TASKS,
  [NotificationType.UPDATE_TASK]: Screens.TASKS,
  [NotificationType.REMOVE_TASK_ASSIGNED]: Screens.TASKS,
  [NotificationType.CREATE_TASK_COMMENT_BY_USER]: Screens.TASKS,
  [NotificationType.CREATE_TASK_COMMENT]: Screens.TASKS,
  [NotificationType.CREATE_FILE_BY_USER]: Screens.DOCS,
  [NotificationType.CREATE_FILE]: Screens.DOCS,
  [NotificationType.SET_SUBSCRIPTION]: Screens.OVERVIEW,
  [NotificationType.DELETE_COOPERATOR_FROM_MY_COMPANY]: Screens.OVERVIEW,
  [NotificationType.REVIEW_CREATED]: Screens.REVIEWS,
  [NotificationType.REVIEW_UPDATED]: Screens.REVIEWS,
  [NotificationType.REVIEW_COMMENT_CREATED]: Screens.REVIEWS,
  [NotificationType.REVIEW_COMMENT_UPDATED]: Screens.REVIEWS,
  [NotificationType.SHOPPING_LIST_ITEM_CREATED]: Screens.SHOPPINT_LIST,
  [NotificationType.SHOPPING_LIST_ITEM_UPDATED]: Screens.SHOPPINT_LIST,
  [NotificationType.SHOPPING_LIST_ITEM_DELETED]: Screens.SHOPPINT_LIST,
  [NotificationType.SHOPPING_LIST_ITEM_PURCHASED]: Screens.SHOPPINT_LIST,
  [NotificationType.SHOPPING_LIST_ITEM_ADD_COMMENT]: Screens.SHOPPINT_LIST,
  [NotificationType.CLIENT_REQUEST_CREATED]: Screens.CLIENT_REQUESTS,
  [NotificationType.CLIENT_REQUEST_COMMENT_CREATED]: Screens.CLIENT_REQUESTS,
  [NotificationType.EXPENSE_CREATED]: Screens.EXPENSES,
  [NotificationType.EXPENSE_ACCEPTED]: Screens.EXPENSES,
  [NotificationType.EXPENSE_REJECTED]: Screens.EXPENSES,
  [NotificationType.EXPENSE_COMMENT_CREATED]: Screens.EXPENSES,
}
export const isNotificationToScreen = (
  screen: Screens,
  notificationType: NotificationType,
) => {
  return (
    NotificationTypesPerScreen[screen] !== undefined &&
    NotificationTypesPerScreen[screen].includes(notificationType)
  )
}

let isNotificationSetup = false
let unsubscribe: (() => void) | null = null

export const useNotifications = () => {
  const [setTokenDeviceToUser] = useMutation(SET_TOKEN_TO_USER)
  const [markAsReadNotification] = useMutation(MARK_AS_READ_NOTIFICATION)
  const router = useRouter()
  const { setNotification } = useNotificationContext()

  const navigateToNotifications = useCallback(
    (remoteNotification: RemoteNotificationRequest) => {
      let notificationData
      if (remoteNotification?.content?.data) {
        notificationData = remoteNotification.content.data
      }
      if (remoteNotification?.trigger?.payload) {
        notificationData = remoteNotification.trigger.payload
      }

      console.log('PKB734 navigateToNotifications 2 ', notificationData)
      if (notificationData) {
        const notificationPath = NotificationTypeToScreen[notificationData.type as NotificationType]
        const notification = JSON.stringify({ data: notificationData })
        console.log('PKB734 navigateToNotifications path ', notificationPath)
        if (notificationPath) {
          router.navigate({
            pathname: `/(withDrawer)/notifications/${notificationPath}`,
            params: { notification },
          })
          markAsReadNotification({
            variables: { id: notificationData.notificationId },
          }).then(() => {
            console.log('mark as read for notification', notification)
          })
        }
      }
    },
    [router],
  )
  const requestUserPermission = async () => {
    try {
      const authStatus = await messaging().requestPermission()
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL

      if (enabled) {
        console.log('Authorization status:', authStatus)
      } else {
        console.log('Notification permission denied, status:', authStatus)
      }
      return enabled
    } catch (error) {
      console.log('Error requesting notification permission:', error)
      return false
    }
  }

  const setup = () => {
    console.log('TOKEN PKB734 start - Platform:', Platform.OS)
    // Skip if already setup
    if (isNotificationSetup) {
      console.log('Notification already setup, skipping')
      return
    }

    // Check if Firebase is available
    if (!messaging) {
      console.log('Firebase messaging not available')
      return
    }

    requestUserPermission().then(async (enabled) => {
      console.log('TOKEN PKB734 enabled', enabled)
      if (enabled) {
        try {
          // Register device for remote messages first (required on iOS)
          if (Platform.OS === 'ios') {
            console.log('Registering iOS device for remote messages...')
            
            // Set up background message handler first (sometimes helps with registration)
            messaging().setBackgroundMessageHandler(async remoteMessage => {
              console.log('Message handled in the background!', remoteMessage);
            });
            
            try {
              await messaging().registerDeviceForRemoteMessages()
              console.log('iOS device successfully registered for remote messages')
              
              // Verify registration status
              const isRegistered = messaging().isDeviceRegisteredForRemoteMessages
              console.log('Registration verification:', isRegistered)
              
              // Wait a moment for registration to take effect
              await new Promise(resolve => setTimeout(resolve, 1000))
            } catch (registerError) {
              console.log('Error registering device for remote messages:', registerError)
              // Don't throw error, continue with retry logic
            }
          }
          
          // Now get the FCM token with retry logic
          console.log('Attempting to get FCM token...')
          let token = null
          let retryCount = 0
          const maxRetries = 3
          
          while (!token && retryCount < maxRetries) {
            try {
              token = await messaging().getToken()
              if (token) {
                console.log('Successfully obtained FCM token')
                break
              }
            } catch (tokenError) {
              console.log(`Token retrieval attempt ${retryCount + 1} failed:`, tokenError)
              
              // If it's still the unregistered error on iOS, try registering again
              if (Platform.OS === 'ios' && tokenError.code === 'messaging/unregistered') {
                console.log('Re-attempting device registration...')
                try {
                  await messaging().registerDeviceForRemoteMessages()
                  await new Promise(resolve => setTimeout(resolve, 2000))
                } catch (reRegisterError) {
                  console.log('Re-registration failed:', reRegisterError)
                }
              }
            }
            
            retryCount++
            if (retryCount < maxRetries) {
              console.log(`Retrying token retrieval in 2 seconds... (attempt ${retryCount + 1}/${maxRetries})`)
              await new Promise(resolve => setTimeout(resolve, 2000))
            }
          }
          
          if (!token) {
            console.log('Failed to obtain FCM token after all attempts')
            return
          }
          
          console.log('TOKEN SAVE PKB734', token)
          isNotificationSetup = true
          
          await setTokenDeviceToUser({
            variables: {
              token,
            },
          })
          console.log('TOKEN PKB734 end', token)
          
          // Set up token refresh listener
          messaging().onTokenRefresh((newToken) => {
            console.log('PKB734 New FCM token received:', newToken)
            // Update the token on the server when it refreshes
            setTokenDeviceToUser({
              variables: {
                token: newToken,
              },
            }).catch((err) => console.log('Error updating refreshed token:', err))
          })
          
        } catch (err) {
          console.log('ERROR TOKEN PKB734', err)
          // Reset the setup flag so it can be retried
          isNotificationSetup = false
        }
      }
    })

    // Set up the notification handler for the app
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    })

    // Handle user clicking on a notification and open the screen
    const handleNotificationClick = async (response: any) => {
      console.log('NOTIFICATION CLICK:', JSON.stringify(response))
      const content = response?.notification
        ?.request as RemoteNotificationRequest

      if (content !== null) {
        const processNotification = () => {
            navigateToNotifications(content)
        }

        if (AppState.currentState === 'active') {
          setTimeout(processNotification, 5000)
        } else {
          const handleAppStateChange = (nextAppState: string) => {
            if (nextAppState === 'active') {
              setTimeout(processNotification, 1000)
            }
          }
          AppState.addEventListener('change', handleAppStateChange)
        }
      }
    }

    // Listen for user clicking on a notification
    const notificationClickSubscription =
      Notifications.addNotificationResponseReceivedListener(
        handleNotificationClick,
      )

    // Handle user opening the app from a notification (when the app is in the background)
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log(
        'NOTIFICATION Notification caused app to open from background state:',
        JSON.stringify(remoteMessage),
      )
    })

    // Check if the app was opened from a notification (when the app was completely quit)
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log(
            'NOTIFICATION Notification caused app to open from quit state:',
            JSON.stringify(remoteMessage),
          )
        }
      })

    // Handle push notifications when the app is in the background
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log('Message handled in the background!', remoteMessage)
      const notification = {
        title: remoteMessage?.notification?.title,
        body: remoteMessage?.notification?.body,
        data: remoteMessage.data, // optional data payload
      }

      // Schedule the notification with a null trigger to show immediately
      await Notifications.scheduleNotificationAsync({
        content: notification,
        trigger: null,
      })
    })

    // Handle push notifications when the app is in the foreground
    const handlePushNotification = async (
      remoteMessage: RemoteNotification,
    ) => {
      console.log(
        'PKB734 NOTIFICATION: Handle push notifications when the app is in the foreground',
        JSON.stringify(remoteMessage),
      )

      const notification = {
        title: remoteMessage.notification.title,
        body: remoteMessage.notification.body,
        data: remoteMessage.data, // optional data payload
      }
      setNotification(
        remoteMessage?.data.type,
        remoteMessage.messageId,
        remoteMessage.data,
      )

      Toast.show({
        type: 'notification',
        text1: remoteMessage.notification.title,
        text2: remoteMessage.notification.body,
        onPress: () => {
          navigateToNotifications({
            content: {
              data: remoteMessage.data,
              title: remoteMessage.notification.title,
              body: remoteMessage.notification.body,
            },
            trigger: {
              payload: {
                ...remoteMessage.data,
                aps: {
                  alert: {
                    title: remoteMessage.notification.title,
                    body: remoteMessage.notification.body,
                  },
                },
                type: remoteMessage.data.type,
              },
            },
          })
        },
      })

      // Check if the app is in the foreground
      // if (AppState.currentState === 'active') {
      //   // Schedule the notification with a null trigger to show immediately
      //   await Notifications.scheduleNotificationAsync({
      //     content: notification,
      //     trigger: null,
      //   })
      // }
    }

    // Listen for push notifications when the app is in the foreground
    if (!unsubscribe) {
      unsubscribe = messaging().onMessage(handlePushNotification)
    }

    // Clean up the notification click listener
    return () => {
      if (notificationClickSubscription) {
        notificationClickSubscription.remove()
      }
    }
  }

  useEffect(() => {
    const cleanup = setup()
    return cleanup
  }, [])

  return { requestUserPermission, setup }
}
