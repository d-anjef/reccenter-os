import { useEffect, useState } from 'react'

const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [show,           setShow]           = useState(false)
  const [dismissed,      setDismissed]      = useState(false)

  useEffect(() => {
    // Check if already dismissed in this session
    const wasDismissed = sessionStorage.getItem('pwa-install-dismissed')
    if (wasDismissed) return

    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) return

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      // Show after 30 seconds (don't interrupt immediately)
      setTimeout(() => setShow(true), 30000)
    }

    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    console.log('[PWA] Install outcome:', outcome)
    setDeferredPrompt(null)
    setShow(false)
  }

  const handleDismiss = () => {
    sessionStorage.setItem('pwa-install-dismissed', 'true')
    setDismissed(true)
    setShow(false)
  }

  if (!show || dismissed) return null

  return (
    <div style={{
      position    : 'fixed',
      bottom      : 24,
      left        : 16,
      right       : 16,
      zIndex      : 9998,
      background  : '#ffffff',
      border      : '1px solid #e8e8e8',
      borderRadius: 16,
      padding     : '16px 20px',
      display     : 'flex',
      alignItems  : 'center',
      gap         : 14,
      boxShadow   : '0 8px 40px rgba(0,0,0,0.12)',
      maxWidth    : 420,
      margin      : '0 auto',
      animation   : 'pwa-slide-up 300ms cubic-bezier(0.16,1,0.3,1) both',
    }}>
      <style>{`
        @keyframes pwa-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
      `}</style>

      {/* App icon */}
      <img
        src="/icons/icon-72.png"
        alt="RecCenterOS"
        style={{
          width       : 48,
          height      : 48,
          borderRadius: 12,
          flexShrink  : 0,
        }}
      />

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize    : 14,
          fontWeight  : 700,
          color       : '#0a0a0a',
          marginBottom: 2,
          letterSpacing: '-0.02em',
        }}>
          Install RecCenterOS
        </div>
        <div style={{ fontSize: 12, color: '#737373', lineHeight: 1.4 }}>
          Add to home screen for quick access
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
        <button
          onClick={handleInstall}
          style={{
            background  : '#0a0a0a',
            border      : 'none',
            color       : '#ffffff',
            borderRadius: 8,
            padding     : '7px 14px',
            fontSize    : 12,
            fontWeight  : 700,
            cursor      : 'pointer',
            fontFamily  : 'inherit',
            whiteSpace  : 'nowrap',
          }}
        >
          Install
        </button>
        <button
          onClick={handleDismiss}
          style={{
            background  : 'transparent',
            border      : 'none',
            color       : '#a3a3a3',
            borderRadius: 8,
            padding     : '4px 8px',
            fontSize    : 11,
            cursor      : 'pointer',
            fontFamily  : 'inherit',
            textAlign   : 'center',
          }}
        >
          Not now
        </button>
      </div>
    </div>
  )
}

export default PWAInstallPrompt