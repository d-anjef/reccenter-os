import axiosInstance from './axiosInstance'

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw     = window.atob(base64)
  return new Uint8Array(raw.length).map((_, i) => raw.charCodeAt(i))
}

export const isPushSupported = () =>
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window

export const getPushPermissionState = () => {
  if (!('Notification' in window)) return 'unsupported'
  return Notification.permission
}

const registerPushSW = async () => {
  const reg = await navigator.serviceWorker.register('/push-sw.js', { scope: '/' })
  await navigator.serviceWorker.ready
  return reg
}

export const subscribePush = async () => {
  if (!isPushSupported()) {
    throw new Error('Push notifications not supported on this device')
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error('Push permission denied')
  }

  const { data } = await axiosInstance.get('/push/vapid-public-key')
  const publicKey = data?.data?.publicKey || import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!publicKey) throw new Error('VAPID public key not configured')

  const registration = await registerPushSW()

  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly     : true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    })
  }

  await axiosInstance.post('/push/subscribe', { subscription })
  return subscription
}

export const unsubscribePush = async () => {
  if (!isPushSupported()) return

  const registration = await navigator.serviceWorker.getRegistration('/')
  if (!registration) return

  const subscription = await registration.pushManager.getSubscription()
  if (subscription) {
    await axiosInstance.post('/push/unsubscribe', { endpoint: subscription.endpoint })
    await subscription.unsubscribe()
  }
}

export const sendTestPush = () =>
  axiosInstance.post('/push/test')