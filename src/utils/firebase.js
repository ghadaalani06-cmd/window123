import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getMessaging, getToken as getMessagingToken, onMessage as onMessagingMessage, isSupported } from 'firebase/messaging'

const firebaseConfig = {
  apiKey: "AIzaSyC9cetovv4C_j0_MCCqGf-RmgFMI-12ceI",
  authDomain: "find-a1709.firebaseapp.com",
  projectId: "find-a1709",
  storageBucket: "find-a1709.firebasestorage.app",
  messagingSenderId: "573737393475",
  appId: "1:573737393475:web:b93e37e4c3b7fb863863f6",
  measurementId: "G-LLTC9KQSY8"
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)

let messagingPromise
export const getMessagingInstance = async () => {
  if (!messagingPromise) {
    messagingPromise = isSupported().then(supported => supported ? getMessaging(app) : null).catch(error => {
      console.warn('Firebase Messaging is unavailable:', error)
      return null
    })
  }
  return messagingPromise
}

export { getMessagingToken as getToken, onMessagingMessage as onMessage }
export default app
