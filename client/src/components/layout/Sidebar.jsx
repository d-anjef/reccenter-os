// client/src/components/layout/Sidebar.jsx

import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth }              from '../../context/AuthContext'
import { useState, useEffect }  from 'react'
import toast                    from 'react-hot-toast'
import {
  HomeIcon, CalendarIcon, ListIcon, CreditCardIcon,
  UserIcon, UsersIcon, SettingsIcon, BarChartIcon,
  ActivityIcon, GridIcon, LogOutIcon, TagIcon,
  ClipboardIcon, BuildingIcon, CheckSquareIcon, MailIcon,
  BrandIcon,
} from './LayoutIcons'
import './layout.styles.css'

// ─── Role-based Navigation ────────────────────────────────────

const ROLE_NAV = {
  member: [
    { section: 'Main', items: [
      { to: '/member/dashboard',   icon: <HomeIcon />,        label: 'Dashboard'   },
      { to: '/member/book',        icon: <CalendarIcon />,    label: 'Book Now'    },
      { to: '/member/bookings',    icon: <ListIcon />,        label: 'My Bookings' },
      { to: '/member/loyalty',     icon: <TagIcon />,         label: 'Rewards'     },
    ]},
    { section: 'Account', items: [
      { to: '/member/memberships', icon: <TagIcon />,         label: 'Memberships' },
      { to: '/member/plans',       icon: <CreditCardIcon />,  label: 'Plans'       },
      { to: '/member/payments',    icon: <CreditCardIcon />,  label: 'Payments'    },
      { to: '/member/attendance',  icon: <CheckSquareIcon />, label: 'Attendance'  },
      { to: '/member/profile',     icon: <UserIcon />,        label: 'Profile'     },
    ]},
  ],

  owner: [
    { section: 'Overview', items: [
      { to: '/owner/dashboard',           icon: <HomeIcon />,        label: 'Dashboard'       },
    ]},
    { section: 'Operations', items: [
      { to: '/owner/approvals',           icon: <CheckSquareIcon />, label: 'Approvals'       },
      { to: '/owner/facilities',          icon: <GridIcon />,        label: 'Facilities'      },
      { to: '/owner/bookings', icon: <ListIcon />, label: 'Bookings' },
      { to: '/owner/members',             icon: <UsersIcon />,       label: 'Members'         },
      { to: '/owner/trainers',            icon: <ActivityIcon />,    label: 'Trainers'        },
      { to: '/owner/events',              icon: <CalendarIcon />,    label: 'Events'          },
      { to: '/owner/plans',               icon: <TagIcon />,         label: 'Plans'           },
      { to: '/owner/broadcasts',          icon: <MailIcon />,        label: 'Broadcasts'      },

    ]},
    { section: 'Finance', items: [
  { to: '/owner/pending-payments',    icon: <CreditCardIcon />,  label: 'Pending Payments' },
  { to: '/owner/payments',            icon: <CreditCardIcon />,  label: 'Payment History'  },
  { to: '/owner/billing',             icon: <CreditCardIcon />,  label: 'Billing'          },
]},
    { section: 'Analytics', items: [
      { to: '/owner/reports/revenue',     icon: <BarChartIcon />,    label: 'Revenue'         },
      { to: '/owner/reports/utilization', icon: <BarChartIcon />,    label: 'Utilization'     },
      { to: '/owner/reports/members',     icon: <ClipboardIcon />,   label: 'Members'         },
      { to: '/owner/reports/attendance',  icon: <CheckSquareIcon />, label: 'Attendance'      },
    ]},
    { section: 'Settings', items: [
      { to: '/owner/settings',            icon: <SettingsIcon />,    label: 'Center Settings' },
    ]},
  ],

  staff: [
    { section: 'Main', items: [
      { to: '/staff/dashboard',      icon: <HomeIcon />,        label: 'Dashboard'         },
      { to: '/staff/today',          icon: <CalendarIcon />,    label: "Today's Bookings"  },
      { to: '/staff/checkins',       icon: <CheckSquareIcon />, label: "Today's Check-ins" },
      { to: '/staff/scanner',        icon: <GridIcon />,        label: 'QR Scanner'        },
      { to: '/staff/check-in',       icon: <UserIcon />,        label: 'Manual Check-in'   },
      { to: '/staff/walk-in',        icon: <CreditCardIcon />,  label: 'Walk-in Booking'   },
    ]},
    { section: 'Manage', items: [
  { to: '/staff/pending-payments', icon: <CreditCardIcon />,  label: 'Pending Payments' },
  { to: '/staff/approvals',        icon: <ClipboardIcon />,   label: 'Approvals'        },
  { to: '/staff/members',          icon: <UsersIcon />,       label: 'Members'          },
  { to: '/staff/events',           icon: <CalendarIcon />,    label: 'Events'           },
]},
    { section: 'Account', items: [
      { to: '/staff/profile',        icon: <UserIcon />,        label: 'Profile'           },
    ]},
  ],

  superadmin: [
    { section: 'Platform', items: [
      { to: '/admin/overview',         icon: <HomeIcon />,        label: 'Overview'         },
    ]},
    { section: 'Management', items: [
      { to: '/admin/centers',          icon: <BuildingIcon />,    label: 'Centers'          },
      { to: '/admin/owners',           icon: <UserIcon />,        label: 'Owners'           },
      { to: '/admin/users',            icon: <UsersIcon />,       label: 'All Users'        },
    ]},
    { section: 'Analytics', items: [
      { to: '/admin/revenue',          icon: <BarChartIcon />,    label: 'Revenue'          },
      { to: '/admin/subscriptions',    icon: <CreditCardIcon />,  label: 'Subscriptions'    },
    ]},
    { section: 'Billing', items: [
      { to: '/admin/upgrade-requests', icon: <CreditCardIcon />,  label: 'Upgrade Requests' },
      { to: '/admin/broadcast',        icon: <MailIcon />,        label: 'Broadcast Email'  },
    ]},
    { section: 'System', items: [
      { to: '/admin/audit-logs',       icon: <ClipboardIcon />,   label: 'Audit Logs'       },
    ]},
  ],
}

// ─── Install Icon ─────────────────────────────────────────────

const InstallIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 16V4M8 12l4 4 4-4" />
    <path d="M4 20h16" />
  </svg>
)

// ─── PWA Install Hook ─────────────────────────────────────────

const usePWAInstall = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstallable,  setIsInstallable]  = useState(false)
  const [isInstalled,    setIsInstalled]    = useState(false)

  useEffect(() => {
    // Already installed (running as standalone)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true)
      return
    }

    // iOS Safari detection (no beforeinstallprompt)
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
    const isInStandaloneMode = 'standalone' in window.navigator && window.navigator.standalone
    if (isIOS && !isInStandaloneMode) {
      setIsInstallable(true) // show iOS instructions
    }

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsInstallable(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true)
      setIsInstallable(false)
      setDeferredPrompt(null)
    })

    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const triggerInstall = async () => {
    // Android / Chrome
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setIsInstalled(true)
        setIsInstallable(false)
      }
      setDeferredPrompt(null)
      return
    }

    // iOS — show instructions toast
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent)
    if (isIOS) {
      toast(
        'To install: tap the Share button then "Add to Home Screen"',
        {
          duration: 5000,
          icon    : '📱',
          style   : {
            fontSize  : 13,
            fontWeight: 500,
            maxWidth  : 320,
          },
        }
      )
    }
  }

  return { isInstallable, isInstalled, triggerInstall }
}

// ─── Helpers ──────────────────────────────────────────────────

const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
}

// ─── Main Component ───────────────────────────────────────────

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout }                    = useAuth()
  const { isInstallable, isInstalled, triggerInstall } = usePWAInstall()
  const navSections                         = ROLE_NAV[user?.role] ?? []

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out successfully')
  }

  const handleInstall = async () => {
    await triggerInstall()
    onClose()
  }

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay${isOpen ? ' visible' : ''}`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`sidebar${isOpen ? ' open' : ''}`}>

        {/* ── Brand ── */}
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <BrandIcon />
          </div>
          <div className="sidebar-brand-info">
            <span className="sidebar-brand-name">
              {user?.companyName ?? user?.centerName ?? 'RecCenterOS'}
            </span>
            <span className="sidebar-brand-role">{user?.role ?? 'user'}</span>
          </div>
        </div>

        {/* ── Navigation ── */}
        <nav className="sidebar-nav">
          {navSections.map((section) => (
            <div className="sidebar-section" key={section.section}>
              <div className="sidebar-section-label">{section.section}</div>
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `sidebar-link${isActive ? ' active' : ''}`
                  }
                  onClick={onClose}
                >
                  <span className="sidebar-link-icon">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}

          {/* ── PWA Install Button ── */}
          {isInstallable && !isInstalled && (
            <div className="sidebar-section">
              <div className="sidebar-section-label">App</div>
              <button
                className="sidebar-install-btn"
                onClick={handleInstall}
              >
                <span className="sidebar-link-icon">
                  <InstallIcon />
                </span>
                <span className="sidebar-install-text">
                  Install App
                </span>
                <span className="sidebar-install-badge">
                  PWA
                </span>
              </button>
            </div>
          )}

          {/* ── Already installed indicator ── */}
          {isInstalled && (
            <div className="sidebar-section">
              <div className="sidebar-installed-notice">
                <span style={{ fontSize: 12 }}>✓</span>
                App installed
              </div>
            </div>
          )}

        </nav>

        {/* ── Footer ── */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt={user?.name ?? 'User'} />
              ) : (
                getInitials(user?.name)
              )}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name ?? 'User'}</div>
              <div className="sidebar-user-email">{user?.email ?? ''}</div>
            </div>
            <button
              className="sidebar-logout-btn"
              onClick={handleLogout}
              title="Sign out"
            >
              <LogOutIcon />
            </button>
          </div>
        </div>

      </aside>
    </>
  )
}

export default Sidebar