// client/src/features/notification/components/NotificationBell.jsx

import { useRef, useState }    from 'react'
import { useNotifications }    from '../../../context/NotificationContext'
import NotificationDropdown    from './NotificationDropdown'
import './notification.bell.css'

export default function NotificationBell() {
  const { unreadCount }  = useNotifications()
  const [open, setOpen]  = useState(false)
  const ref              = useRef(null)

  // Close on outside click
  function handleClickOutside(e) {
    if (ref.current && !ref.current.contains(e.target)) {
      setOpen(false)
    }
  }

  // Attach/detach listener
  if (typeof document !== 'undefined') {
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    } else {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }

  return (
    <div className="notif-bell-wrapper" ref={ref}>
      <button
        className="notif-bell-btn"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
      >
        🔔
        {unreadCount > 0 && (
          <span className="notif-badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <NotificationDropdown onClose={() => setOpen(false)} />
      )}
    </div>
  )
}