import { useEffect, useState } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import toast from 'react-hot-toast'

const PWAUpdatePrompt = () => {
  const [showPrompt, setShowPrompt] = useState(false)

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      if (r) {
        setInterval(() => {
          r.update()
        }, 60 * 60 * 1000)
      }
    },
    onRegisterError(error) {
      console.warn('SW registration error', error)
    },
  })

  useEffect(() => {
    if (needRefresh) setShowPrompt(true)
  }, [needRefresh])

  const handleUpdate = () => {
    updateServiceWorker(true)
    setShowPrompt(false)
  }

  const handleDismiss = () => {
    setNeedRefresh(false)
    setShowPrompt(false)
  }

  if (!showPrompt) return null

  return (
    <div
      style={{
        position    : 'fixed',
        bottom      : 'calc(20px + env(safe-area-inset-bottom))',
        left        : '50%',
        transform   : 'translateX(-50%)',
        zIndex      : 10000,
        background  : '#0a0a0a',
        color       : '#fff',
        padding     : '14px 20px',
        borderRadius: 14,
        boxShadow   : '0 10px 40px rgba(0,0,0,0.4)',
        display     : 'flex',
        alignItems  : 'center',
        gap         : 14,
        maxWidth    : '90vw',
        fontFamily  : '-apple-system, BlinkMacSystemFont, sans-serif',
        animation   : 'slideUp 300ms ease-out',
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { transform: translate(-50%, 100%); opacity: 0; }
          to   { transform: translate(-50%, 0);    opacity: 1; }
        }
      `}</style>

      <div style={{ fontSize: 20 }}>🔄</div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
          New version available
        </div>
        <div style={{ fontSize: 11, color: '#a3a3a3' }}>
          Tap to update for latest features
        </div>
      </div>

      <button
        onClick={handleDismiss}
        style={{
          background: 'transparent',
          color     : '#737373',
          border    : 'none',
          fontSize  : 13,
          fontWeight: 600,
          padding   : '8px 10px',
          cursor    : 'pointer',
        }}
      >
        Later
      </button>

      <button
        onClick={handleUpdate}
        style={{
          background  : '#fff',
          color       : '#0a0a0a',
          border      : 'none',
          padding     : '8px 16px',
          borderRadius: 8,
          fontSize    : 13,
          fontWeight  : 700,
          cursor      : 'pointer',
        }}
      >
        Update
      </button>
    </div>
  )
}

export default PWAUpdatePrompt