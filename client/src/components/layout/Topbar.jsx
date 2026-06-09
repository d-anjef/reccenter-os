import { useAuth }          from '../../context/AuthContext'
import { MenuIcon }         from './LayoutIcons'
import './layout.styles.css'
import NotificationsBell    from '../../features/notification/components/NotificationBell'

const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const Topbar = ({ onMenuClick }) => {
  const { user } = useAuth()
  const firstName = user?.name?.split(' ')[0] ?? 'User'

  return (
    <header className="topbar">

      {/* Left — hamburger + greeting */}
      <div className="topbar-left">
        <button
          className="topbar-hamburger"
          onClick={onMenuClick}
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>

        <span className="topbar-greeting">
          {getGreeting()}, <strong>{firstName}</strong>
        </span>
      </div>

      {/* Right — notifications */}
      <div className="topbar-right">
        <NotificationsBell />
      </div>

    </header>
  )
}

export default Topbar