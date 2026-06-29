import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import axiosInstance from '../services/axiosInstance'

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)

const isPushSupported = () =>
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window

const getPermission = () => {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
  return Notification.permission
}

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64  = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw     = window.atob(base64)
  return new Uint8Array(raw.length).map((_, i) => raw.charCodeAt(i))
}

const subscribePush = async () => {
  if (!isPushSupported()) {
    throw new Error('Push notifications not supported on this device')
  }

  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error(permission === 'denied' ? 'Notifications denied' : 'Permission not granted')
  }

  const { data } = await axiosInstance.get('/push/vapid-public-key')
  const publicKey = data?.data?.publicKey || import.meta.env.VITE_VAPID_PUBLIC_KEY
  if (!publicKey) throw new Error('VAPID public key not configured')

  const registration = await navigator.serviceWorker.register('/push-sw.js', { scope: '/' })
  await navigator.serviceWorker.ready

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

const unsubscribePush = async () => {
  if (!isPushSupported()) return

  const registration = await navigator.serviceWorker.getRegistration('/')
  if (!registration) return

  const subscription = await registration.pushManager.getSubscription()
  if (subscription) {
    await axiosInstance.post('/push/unsubscribe', { endpoint: subscription.endpoint })
    await subscription.unsubscribe()
  }
}

const sendTestPush = () => axiosInstance.post('/push/test')

const PushNotificationCard = () => {
  const [supported, setSupported]     = useState(false)
  const [permission, setPermission]   = useState('default')
  const [subscribing, setSubscribing] = useState(false)
  const [subscribed, setSubscribed]   = useState(false)

  useEffect(() => {
    const checkStatus = async () => {
      const isSupp = isPushSupported()
      setSupported(isSupp)
      setPermission(getPermission())

      if (isSupp && Notification.permission === 'granted') {
        const reg = await navigator.serviceWorker.getRegistration('/')
        const sub = await reg?.pushManager.getSubscription()
        setSubscribed(!!sub)
      }
    }
    checkStatus()
  }, [])

  const handleEnable = async () => {
    setSubscribing(true)
    try {
      await subscribePush()
      setSubscribed(true)
      setPermission('granted')
      toast.success('Push notifications enabled!')
    } catch (err) {
      toast.error(err.message ?? 'Could not enable push notifications')
    } finally {
      setSubscribing(false)
    }
  }

  const handleDisable = async () => {
    setSubscribing(true)
    try {
      await unsubscribePush()
      setSubscribed(false)
      toast.success('Push notifications disabled')
    } catch {
      toast.error('Could not disable push notifications')
    } finally {
      setSubscribing(false)
    }
  }

  const handleTest = async () => {
    try {
      await sendTestPush()
      toast.success('Test sent — check your notifications')
    } catch {
      toast.error('Test failed')
    }
  }

  if (!supported) {
    return (
      <div style={{
        padding     : 20,
        background  : '#fafafa',
        border      : '1px solid #e8e8e8',
        borderRadius: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <BellIcon />
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Push Notifications</h3>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: '#737373' }}>
          Not supported on this device. Try Chrome on Android or Safari on iOS 16.4+.
        </p>
      </div>
    )
  }

  const isBlocked = permission === 'denied'

  return (
    <div style={{
      padding     : 20,
      background  : '#fff',
      border      : '1px solid #e8e8e8',
      borderRadius: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <BellIcon />
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Push Notifications</h3>
      </div>
      <p style={{ margin: '0 0 16px', fontSize: 13, color: '#737373' }}>
        Get instant alerts on your phone — even when the app is closed
      </p>

      {isBlocked ? (
        <div style={{
          padding     : 12,
          background  : '#fef2f2',
          border      : '1px solid #fca5a5',
          borderRadius: 8,
          fontSize    : 13,
          color       : '#991b1b',
        }}>
          Notifications are blocked. Enable them in your browser settings, then refresh this page.
        </div>
      ) : subscribed ? (
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleTest}
            disabled={subscribing}
            style={{
              padding     : '10px 16px',
              background  : '#fff',
              color       : '#0a0a0a',
              border      : '1.5px solid #e5e5e5',
              borderRadius: 8,
              fontSize    : 13,
              fontWeight  : 600,
              cursor      : 'pointer',
            }}
          >
            Send Test
          </button>
          <button
            onClick={handleDisable}
            disabled={subscribing}
            style={{
              padding     : '10px 16px',
              background  : 'transparent',
              color       : '#dc2626',
              border      : '1.5px solid #fca5a5',
              borderRadius: 8,
              fontSize    : 13,
              fontWeight  : 600,
              cursor      : 'pointer',
            }}
          >
            Disable
          </button>
        </div>
      ) : (
        <button
          onClick={handleEnable}
          disabled={subscribing}
          style={{
            padding     : '12px 20px',
            background  : '#0a0a0a',
            color       : '#fff',
            border      : 'none',
            borderRadius: 8,
            fontSize    : 14,
            fontWeight  : 700,
            cursor      : subscribing ? 'not-allowed' : 'pointer',
            opacity     : subscribing ? 0.6 : 1,
          }}
        >
          {subscribing ? 'Setting up…' : 'Enable Notifications'}
        </button>
      )}
    </div>
  )
}

export default PushNotificationCard