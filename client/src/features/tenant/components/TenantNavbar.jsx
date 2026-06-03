// client/src/features/tenant/components/TenantNavbar.jsx
// Public-facing navbar for tenant subdomains

import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'

const NAV_LINKS = [
  { to: '/',           label: 'Home'       },
  { to: '/facilities', label: 'Facilities' },
  { to: '/plans',      label: 'Membership' },
  { to: '/about',      label: 'About'      },
  { to: '/contact',    label: 'Contact'    },
]

const MenuIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6"  x2="21" y2="6"  />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

const CloseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6"  x2="6"  y2="18" />
    <line x1="6"  y1="6"  x2="18" y2="18" />
  </svg>
)

const TenantNavbar = () => {
  const { tenant }          = useTenant()
  const location            = useLocation()
  const [menuOpen, setOpen] = useState(false)

  // Close menu on route change
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const centerName = tenant?.name ?? 'Recreation Center'
  const logo       = tenant?.branding?.logo ?? null
  const initial    = centerName.charAt(0).toUpperCase()

  return (
    <header className="tp-navbar">
      <div className="tp-container">
        <div className="tp-navbar-inner">

          {/* Brand */}
          <Link to="/" className="tp-navbar-brand" aria-label={centerName}>
            {logo
              ? <img src={logo} alt={centerName} className="tp-navbar-logo" />
              : <span className="tp-navbar-logo-fallback">{initial}</span>
            }
            <span>{centerName}</span>
          </Link>

          {/* Desktop nav links */}
          <nav className="tp-navbar-links" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  'tp-navbar-link' + (isActive ? ' is-active' : '')
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="tp-navbar-actions">
            <Link to="/auth/login" className="tp-btn tp-btn-ghost tp-btn-sm">
              Sign In
            </Link>
            <Link to="/auth/register" className="tp-btn tp-btn-primary tp-btn-sm">
              Join Now
            </Link>

            {/* Mobile toggle */}
            <button
              className="tp-navbar-toggle"
              onClick={() => setOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="tp-mobile-menu">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                'tp-navbar-link' + (isActive ? ' is-active' : '')
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/auth/login" className="tp-btn tp-btn-ghost">
            Sign In
          </Link>
          <Link to="/auth/register" className="tp-btn tp-btn-primary">
            Join Now
          </Link>
        </div>
      )}
    </header>
  )
}

export default TenantNavbar