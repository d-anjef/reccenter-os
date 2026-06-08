// client/src/features/notification/components/NotificationDropdown.jsx

import { useNavigate }       from 'react-router-dom'
import { useNotifications }  from '../../../context/NotificationContext'

const TYPE_ICONS = {
  'booking_confirmed':       '✅',
  'booking_cancelled':       '❌',
  'payment_received':        '💰',
  'payment_rejected':        '💔',
  'bank_transfer_approved':  '💚',
  'bank_transfer_rejected':  '🔴',
  'event_tomorrow':          '🎯',
  'membership_expiring':     '⚠️',
  'membership_expired':      '🔴',
  'subscription_overdue':    '⚠️',
  'subscription_suspended':  '⛔',
  'recurring_generated':     '🔄',
}

export default function NotificationDropdown({ onClose }) {
  const { notifications, markAsRead, markAllAsRead } = useNotifications()
  const navigate = useNavigate()

  async function handleClick(notif) {
    if (!notif.isRead) {
      await markAsRead(notif._id)
    }
    if (notif.link) {
      navigate(notif.link)
      onClose()
    }
  }

  async function handleMarkAll() {
    await markAllAsRead()
  }

  return (
    <div className="notif-dropdown">
      <div className="notif-dropdown-header">
        <span>Notifications</span>
        <button className="notif-mark-all" onClick={handleMarkAll}>
          Mark all read
        </button>
      </div>

      <div className="notif-list">
        {(!notifications || notifications.length === 0) ? (
          <div className="notif-empty">No notifications yet.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={'notif-item' + (!n.isRead ? ' unread' : '')}
              onClick={() => handleClick(n)}
            >
              <span className="notif-icon">
                {TYPE_ICONS[n.type] || '📋'}
              </span>
              <div className="notif-content">
                <div className="notif-title">{n.title}</div>
                <div className="notif-message">{n.message}</div>
                <div className="notif-time">
                  {new Date(n.createdAt).toLocaleTimeString('en-NP', {
                    hour:   '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
              {!n.isRead && <span className="notif-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  )
}