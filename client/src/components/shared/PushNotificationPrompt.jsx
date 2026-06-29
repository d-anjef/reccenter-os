import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'

const STORAGE_KEY    = 'pushPromptState'
const SNOOZE_DAYS    = 7
const SHOW_DELAY_MS  = 5000

const HIDDEN_PATHS = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/auth',
]

const BellIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
)

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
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

const readPromptState = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
}

const writePromptState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

const shouldShowPrompt = () => {
  if (!isPushSupported()) return false

  const permission = getPermission()
  if (permission === 'granted' || permission === 'denied') return false

  const state = readPromptState()
  if (!state) return true
  if (state.permanentlyDismissed) return false

  if (state.snoozedUntil) {
    const snoozedUntil = new Date(state.snoozedUntil)
    if (snoozedUntil > new Date()) return false
  }

  return true
}

const PushNotificationPrompt = () => {
  const location = useLocation()
  const [visible, setVisible]       = useState(false)
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    const isOnAuthPath = HIDDEN_PATHS.some((p) => location.pathname.startsWith(p))
    if (isOnAuthPath) {
      setVisible(false)
      return
    }

    if (!shouldShowPrompt()) return

    const timer = setTimeout(() => setVisible(true), SHOW_DELAY_MS)
    return () => clearTimeout(timer)
  }, [location.pathname])

  const handleEnable = async () => {
    setSubscribing(true)
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        if (permission === 'denied') {
          writePromptState({ permanentlyDismissed: true, deniedAt: new Date().toISOString() })
          toast.error('Notifications blocked. Enable them later in your profile.')
        }
        setVisible(false)
        return
      }

      const axiosInstance = (await import('../../services/axiosInstance')).default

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

      toast.success('Notifications enabled! 🔔')
      writePromptState({ permanentlyDismissed: true, enabledAt: new Date().toISOString() })
      setVisible(false)
    } catch (err) {
      toast.error(err?.message ?? 'Could not enable notifications')
      setVisible(false)
    } finally {
      setSubscribing(false)
    }
  }

  const handleSnooze = () => {
    const snoozedUntil = new Date(Date.now() + SNOOZE_DAYS * 24 * 60 * 60 * 1000)
    writePromptState({ snoozedUntil: snoozedUntil.toISOString() })
    setVisible(false)
  }

  const handleDismiss = () => {
    writePromptState({ permanentlyDismissed: true })
    setVisible(false)
  }

  if (!visible) return null

  return (
    <>
      <div
        style={{
          position : 'fixed',
          inset    : 0,
          background: 'rgba(0,0,0,0.3)',
          zIndex   : 9998,
          animation: 'pushPromptFadeIn 250ms ease',
        }}
        onClick={handleSnooze}
      />

      <div
        style={{
          position    : 'fixed',
          bottom      : 0,
          left        : 0,
          right       : 0,
          background  : '#fff',
          borderRadius: '20px 20px 0 0',
          boxShadow   : '0 -8px 32px rgba(0,0,0,0.15)',
          zIndex      : 9999,
          padding     : '24px 20px calc(24px + env(safe-area-inset-bottom))',
          animation   : 'pushPromptSlideUp 350ms cubic-bezier(0.16, 1, 0.3, 1)',
          maxWidth    : 480,
          margin      : '0 auto',
        }}
      >
        <button
          onClick={handleDismiss}
          aria-label="Close"
          style={{
            position    : 'absolute',
            top         : 16,
            right       : 16,
            width       : 32,
            height      : 32,
            borderRadius: '50%',
            background  : '#f5f5f5',
            border      : 'none',
            color       : '#737373',
            cursor      : 'pointer',
            display     : 'flex',
            alignItems  : 'center',
            justifyContent: 'center',
          }}
        >
          <CloseIcon />
        </button>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
          <div
            style={{
              width        : 52,
              height       : 52,
              borderRadius : 14,
              background   : '#fffbeb',
              color        : '#f59e0b',
              display      : 'flex',
              alignItems   : 'center',
              justifyContent: 'center',
              flexShrink   : 0,
            }}
          >
            <BellIcon />
          </div>

          <div style={{ flex: 1, paddingTop: 2 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0a0a0a' }}>
              Stay in the loop
            </h3>
            <p style={{ margin: '6px 0 0', fontSize: 14, color: '#525252', lineHeight: 1.5 }}>
              Get instant reminders for your bookings, even when the app is closed.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button
            onClick={handleSnooze}
            disabled={subscribing}
            style={{
              flex        : 1,
              padding     : '13px',
              background  : '#fff',
              color       : '#525252',
              border      : '1.5px solid #e5e5e5',
              borderRadius: 12,
              fontSize    : 14,
              fontWeight  : 600,
              cursor      : 'pointer',
            }}
          >
            Not Now
          </button>
          <button
            onClick={handleEnable}
            disabled={subscribing}
            style={{
              flex        : 1.5,
              padding     : '13px',
              background  : '#0a0a0a',
              color       : '#fff',
              border      : 'none',
              borderRadius: 12,
              fontSize    : 14,
              fontWeight  : 700,
              cursor      : subscribing ? 'not-allowed' : 'pointer',
              opacity     : subscribing ? 0.6 : 1,
            }}
          >
            {subscribing ? 'Setting up…' : 'Enable'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pushPromptFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes pushPromptSlideUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
    </>
  )
}

export default PushNotificationPrompt