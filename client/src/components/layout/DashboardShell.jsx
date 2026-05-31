import { useState }      from 'react'
import Sidebar           from './Sidebar'
import Topbar            from './Topbar'
import FirstLoginBanner  from '../common/FirstLoginBanner'

const DashboardShell = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="dashboard-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <FirstLoginBanner />
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardShell