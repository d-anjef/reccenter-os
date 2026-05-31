// client/src/components/common/FirstLoginBanner.jsx

import { useState }        from 'react'
import { Link }            from 'react-router-dom'
import { useAuth }         from '../../context/AuthContext'
import './FirstLoginBanner.css'

const FirstLoginBanner = () => {
  const { showFirstLoginBanner, firstLoginBannerMessage } = useAuth()
  const [dismissed, setDismissed]                         = useState(false)

  if (!showFirstLoginBanner || dismissed) return null

  return (
    <div className="first-login-banner">
      <div className="first-login-banner-content">
        <span className="first-login-banner-icon">🔐</span>
        <span className="first-login-banner-text">
          {firstLoginBannerMessage}
        </span>
        <Link to="/auth/change-password" className="first-login-banner-btn">
          Change Password
        </Link>
      </div>
      <button
        className="first-login-banner-close"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
      >
        ✕
      </button>
    </div>
  )
}

export default FirstLoginBanner