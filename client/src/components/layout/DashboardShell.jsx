import { useState }  from 'react'
import Sidebar       from './Sidebar'
import Topbar        from './Topbar'
import './layout.styles.css'

const DashboardShell = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="dashboard-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="dashboard-main">
        <Topbar onMenuClick={() => setSidebarOpen((v) => !v)} />
        <main className="dashboard-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardShell