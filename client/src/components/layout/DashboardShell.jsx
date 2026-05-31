// client/src/components/layout/DashboardShell.jsx
// Add FirstLoginBanner at the top of every dashboard

import Sidebar           from './Sidebar'
import Topbar            from './Topbar'
import FirstLoginBanner  from '../common/FirstLoginBanner'
import './DashboardShell.css'

const DashboardShell = ({ children }) => {
  return (
    <div className="shell">
      <Sidebar />
      <div className="shell-main">
        {/* First login password warning — shown across all dashboards */}
        <FirstLoginBanner />
        <Topbar />
        <main className="shell-content">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardShell