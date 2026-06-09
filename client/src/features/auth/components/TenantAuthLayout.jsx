// client/src/features/auth/components/TenantAuthLayout.jsx

import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'

const TenantAuthLayout = ({ children, pageType = 'login' }) => {
  const { tenant } = useTenant()

  const centerName   = tenant?.name ?? 'Recreation Center'
  const primaryColor = tenant?.branding?.primaryColor ?? '#0a0a0a'
  const logo         = tenant?.branding?.logo ?? null

  return (
    <div className="ta-shell">
      {/* Center brand header */}
      <header className="ta-topbar">
        <div className="ta-center-brand">
          {logo ? (
            <img src={logo} alt={centerName} className="ta-center-logo" />
          ) : (
            <div
              className="ta-center-mark"
              style={{ background: primaryColor }}
            >
              {centerName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="ta-center-info">
            <div className="ta-center-name">{centerName}</div>
            <div className="ta-center-tag">
              {pageType === 'login' ? 'Members portal' : 'New registration'}
            </div>
          </div>
        </div>

        <div className="ta-powered">
          <span>Powered by</span>
          <a
            href="https://reccenteros.xyz"
            target="_blank"
            rel="noreferrer"
            className="ta-powered-link"
          >
            RecCenterOS
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className="ta-main">
        <div
          className="ta-card"
          style={{ '--brand-color': primaryColor }}
        >
          {/* Color accent strip */}
          <div
            className="ta-card-accent"
            style={{ background: primaryColor }}
          />

          <div className="ta-card-inner">{children}</div>
        </div>

        {/* Trust footer */}
        <div className="ta-trust">
          <div className="ta-trust-item">
            <span className="ta-trust-dot" />
            <span>Secure connection</span>
          </div>
          <div className="ta-trust-item">
            <span className="ta-trust-dot" />
            <span>Your data is protected</span>
          </div>
        </div>
      </main>
    </div>
  )
}

export default TenantAuthLayout