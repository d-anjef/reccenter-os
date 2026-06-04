import { useAuth }          from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { MenuIcon, BellIcon } from '../layout/LayoutIcons'
import './layout.styles.css'

const Topbar = ({ onMenuClick }) => {
  const { user }        = useAuth()
  const { unreadCount } = useNotifications()

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="topbar-hamburger" onClick={onMenuClick}>
          <MenuIcon />
        </button>
        <span className="topbar-greeting">
          {getGreeting()}, <strong>{user?.name?.split(' ')[0] ?? 'User'}</strong>
        </span>
      </div>

      <div className="topbar-right">
        <button className="notification-bell" title="Notifications">
          <BellIcon />
          {unreadCount > 0 && <span className="notification-badge" />}
        </button>
      </div>
    </header>
  )
}

export default Topbar