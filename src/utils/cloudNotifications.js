import { auth, db } from './firebase'
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query,
  serverTimestamp, updateDoc
} from 'firebase/firestore'

const notificationsRef = (uid) => collection(db, 'users', uid, 'notifications')

export const subscribeToNotifications = (onData, onError = console.error) => {
  const user = auth.currentUser
  if (!user) {
    onData([])
    return () => {}
  }
  const q = query(notificationsRef(user.uid), orderBy('createdAt', 'desc'))
  return onSnapshot(q, snapshot => {
    onData(snapshot.docs.map(item => ({ id: item.id, ...item.data() })))
  }, onError)
}

export const createNotification = async ({ title, message, type = 'info' }) => {
  const user = auth.currentUser
  if (!user) throw new Error('Sign in to save notifications across devices.')
  return addDoc(notificationsRef(user.uid), {
    title, message, type, read: false, createdAt: serverTimestamp()
  })
}

export const markNotificationRead = async (id) => {
  const user = auth.currentUser
  if (!user) throw new Error('You must be signed in.')
  return updateDoc(doc(db, 'users', user.uid, 'notifications', id), { read: true })
}

export const removeNotification = async (id) => {
  const user = auth.currentUser
  if (!user) throw new Error('You must be signed in.')
  return deleteDoc(doc(db, 'users', user.uid, 'notifications', id))
}

export const savePushDevice = async (token) => {
  const user = auth.currentUser
  if (!user) throw new Error('Sign in before enabling push notifications.')
  const deviceId = encodeURIComponent(token)
  const ref = doc(db, 'users', user.uid, 'devices', deviceId)
  const { setDoc } = await import('firebase/firestore')
  await setDoc(ref, { token, platform: navigator.userAgent, updatedAt: serverTimestamp() }, { merge: true })
}

export const removePushDevice = async (token) => {
  const user = auth.currentUser
  if (!user || !token) return
  await deleteDoc(doc(db, 'users', user.uid, 'devices', encodeURIComponent(token)))
}
