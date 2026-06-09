import { useNavigate }      from 'react-router-dom'
import { useNotifications } from '../../../context/NotificationContext'
import {
  InboxIcon, ArrowRightIcon, BellIcon,
  getNotificationConfig,
} from './NotificationIcons'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtTime = (date) => {
  const d       = new Date(date)
  const now     = new Date()
  const diffMs  = now - d
  const diffMin = Math.floor(diffMs / 60_000)
  const diffHr  = Math.floor(diffMs / 3_600_000)
  const diffDay = Math.floor(diffMs / 86_400_000)

  if (diffMin < 1)   return 'Just now'
  if (diffMin < 60)  return `${diffMin}m ago`
  if (diffHr  < 24)  return `${diffHr}h ago`
  if (diffDay < 7)   return `${diffDay}d ago`

  return d.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short',
  })
}

// ─── Notification Item ────────────────────────────────────────────────────────

const NotificationItem = ({ notification: n, onClick }) => {
  const { Icon, color } = getNotificationConfig(n.type)

  return (
    <div
      className={`notif-item${!n.isRead ? ' unread' : ''}`}
      onClick={() => onClick(n)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(n)}
    >
      {/* Type icon */}
      <div className={`notif-icon ${color}`}>
        <Icon />
      </div>

      {/* Content */}
      <div className="notif-content">
        <div className="notif-title">{n.title}</div>
        {n.message && (
          <div className="notif-message">{n.message}</div>
        )}
        <div className="notif-time">{fmtTime(n.createdAt)}</div>
      </div>

      {/* Unread dot */}
      {!n.isRead && <span className="notif-dot" />}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function NotificationDropdown({ onClose }) {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications()
  const navigate = useNavigate()

  const hasNotifications = notifications && notifications.length > 0

  const handleClick = async (n) => {
    if (!n.isRead) {
      await markAsRead(n._id)
    }
    if (n.link) {
      navigate(n.link)
      onClose()
    }
  }

  const handleMarkAll = async () => {
    if (unreadCount === 0) return
    await markAllAsRead()
  }

  return (
    <div className="notif-dropdown">

      {/* ── Header ── */}
      <div className="notif-dropdown-header">
        <span className="notif-dropdown-title">
          Notifications
          {unreadCount > 0 && (
            <span className="notif-unread-count">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </span>
        <button
          className="notif-mark-all"
          onClick={handleMarkAll}
          disabled={unreadCount === 0}
        >
          Mark all read
        </button>
      </div>

      {/* ── List ── */}
      <div className="notif-list">
        {hasNotifications ? (
          notifications.map((n, i) => (
            <div
              key={n._id}
              style={{ animationDelay: `${Math.min(i * 30, 200)}ms` }}
            >
              <NotificationItem
                notification={n}
                onClick={handleClick}
              />
            </div>
          ))
        ) : (
          <div className="notif-empty">
            <div className="notif-empty-icon">
              <InboxIcon />
            </div>
            <h3 className="notif-empty-title">You're all caught up</h3>
            <p className="notif-empty-desc">
              New notifications will appear here when they arrive.
            </p>
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      {hasNotifications && (
        <div className="notif-dropdown-footer">
          <button
            className="notif-view-all"
            onClick={() => { onClose(); /* navigate to all if route exists */ }}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
          >
            View all notifications
            <ArrowRightIcon />
          </button>
        </div>
      )}

    </div>
  )
}