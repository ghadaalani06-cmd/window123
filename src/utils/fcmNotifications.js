import { getMessagingInstance, getToken, onMessage } from './firebase'
import { savePushDevice, removePushDevice } from './cloudNotifications'

const VAPID_KEY = 'BB-SUHcjxWwYZrriDgWwpNtTewt5aiyxwVjaCcflxVqw13T0Lytdt-dB_MeP9ZOw5CLOm7qXTiPTxCdD7w8MjtY'

export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.requestPermission()
}

export const getFCMToken = async () => {
  try {
    if (!('serviceWorker' in navigator) || !('Notification' in window)) return null
    const messaging = await getMessagingInstance()
    if (!messaging) return null
    const permission = Notification.permission === 'granted'
      ? 'granted'
      : await requestNotificationPermission()
    if (permission !== 'granted') return null

    const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js')
    const token = await getToken(messaging, { vapidKey: VAPID_KEY, serviceWorkerRegistration: registration })
    if (token) {
      localStorage.setItem('fcm_token', token)
      await savePushDevice(token)
      return token
    }
    return null
  } catch (error) {
    console.error('Error getting/saving FCM token:', error)
    return null
  }
}

export const getStoredToken = () => localStorage.getItem('fcm_token')

export const sendTokenToServer = async token => {
  try {
    await savePushDevice(token)
    return true
  } catch (error) {
    console.error('Unable to sync push device to Firestore:', error)
    return false
  }
}

export const setupForegroundMessageListener = async callback => {
  const messaging = await getMessagingInstance()
  if (!messaging) return null
  return onMessage(messaging, payload => {
    if (payload.notification && Notification.permission === 'granted') {
      const { title, body } = payload.notification
      new Notification(title || 'Wellness Reminder', {
        body: body || 'You have a new notification',
        icon: '/sun.jpg',
        badge: '/sun.jpg',
        tag: payload.data?.notificationId || 'wellness-notification',
        data: payload.data
      })
    }
    callback?.(payload)
  })
}

export const areNotificationsSupported = () => 'Notification' in window && 'serviceWorker' in navigator
export const getNotificationPermissionStatus = () => 'Notification' in window ? Notification.permission : 'unsupported'

export const initializeFCM = async callback => {
  if (!areNotificationsSupported()) return null
  await setupForegroundMessageListener(callback)
  return getFCMToken()
}

export const deleteFCMToken = async () => {
  const token = getStoredToken()
  if (token) {
    try { await removePushDevice(token) } catch (error) { console.warn('Could not remove cloud device token:', error) }
  }
  localStorage.removeItem('fcm_token')
}

export const scheduleLocalNotification = (title, body, delay = 0) => {
  if (Notification.permission !== 'granted') return
  setTimeout(() => new Notification(title, { body, icon: '/sun.jpg', badge: '/sun.jpg', tag: 'wellness-reminder' }), delay)
}

export default {
  requestNotificationPermission, getFCMToken, getStoredToken, sendTokenToServer,
  setupForegroundMessageListener, areNotificationsSupported, getNotificationPermissionStatus,
  initializeFCM, deleteFCMToken, scheduleLocalNotification
}
