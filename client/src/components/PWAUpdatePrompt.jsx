import { useEffect, useState } from 'react'
import { useRegisterSW }       from 'virtual:pwa-register/react'

const PWAUpdatePrompt = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('[PWA] Service worker registered:', r)
    },
    onRegisterError(error) {
      console.error('[PWA] Service worker registration failed:', error)
    },
  })

  const [show, setShow] = useState(false)

  useEffect(() => {
    if (needRefresh) setShow(true)
  }, [needRefresh])

  const handleUpdate = () => {
    updateServiceWorker(true)
    setShow(false)
  }

  const handleDismiss = () => {
    setNeedRefresh(false)
    setShow(false)
  }

  if (!show) return null

  return (
    <div style={{
      position      : 'fixed',
      bottom        : 24,
      left          : '50%',
      transform     : 'translateX(-50%)',
      zIndex        : 9999,
      background    : '#0a0a0a',
      color         : '#ffffff',
      borderRadius  : 14,
      padding       : '14px 20px',
      display       : 'flex',
      alignItems    : 'center',
      gap           : 16,
      boxShadow     : '0 8px 32px rgba(0,0,0,0.3)',
      maxWidth      : 'calc(100vw - 48px)',
      width         : 'max-content',
      animation     : 'pwa-slide-up 300ms cubic-bezier(0.16,1,0.3,1) both',
    }}>
      <style>{`
        @keyframes pwa-slide-up {
          from { opacity: 0; transform: translateX(-50%) translateY(16px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0);    }
        }
      `}</style>

      {/* Icon */}
      <div style={{
        width          : 36,
        height         : 36,
        borderRadius   : 8,
        background     : 'rgba(255,255,255,0.1)',
        display        : 'flex',
        alignItems     : 'center',
        justifyContent : 'center',
        flexShrink     : 0,
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        </svg>
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 2 }}>
          Update available
        </div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
          Reload to get the latest version
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
        <button
          onClick={handleDismiss}
          style={{
            background  : 'transparent',
            border      : '1px solid rgba(255,255,255,0.2)',
            color       : 'rgba(255,255,255,0.7)',
            borderRadius: 8,
            padding     : '6px 12px',
            fontSize    : 12,
            fontWeight  : 600,
            cursor      : 'pointer',
            fontFamily  : 'inherit',
          }}
        >
          Later
        </button>
        <button
          onClick={handleUpdate}
          style={{
            background  : '#ffffff',
            border      : 'none',
            color       : '#0a0a0a',
            borderRadius: 8,
            padding     : '6px 14px',
            fontSize    : 12,
            fontWeight  : 700,
            cursor      : 'pointer',
            fontFamily  : 'inherit',
          }}
        >
          Reload
        </button>
      </div>
    </div>
  )
}

export default PWAUpdatePrompt