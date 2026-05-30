import { useAuth }    from '../../../context/AuthContext'
import DashboardShell from '../../../components/layout/DashboardShell'
import { Link }       from 'react-router-dom'

const StaffDashboard = () => {
  const { user } = useAuth()

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Staff Dashboard</h1>
      </div>

      {/* Stats */}
      <div className="grid-3 mb-8">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Today&apos;s Check-ins</span>
            <span className="stat-value">24</span>
          </div>
          <div className="stat-icon primary">✅</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending Cash</span>
            <span className="stat-value">3</span>
          </div>
          <div className="stat-icon warning">💵</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Today&apos;s Bookings</span>
            <span className="stat-value">18</span>
          </div>
          <div className="stat-icon info">📅</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">Quick Actions</h2>
        </div>
        <div className="quick-actions">
          <Link to="/staff/attendance" className="quick-action">
            <div className="quick-action-icon">📱</div>
            <div>
              <div className="quick-action-text">Scan QR</div>
              <div className="quick-action-desc">Check-in members</div>
            </div>
          </Link>
          <Link to="/staff/attendance" className="quick-action">
            <div className="quick-action-icon">🔍</div>
            <div>
              <div className="quick-action-text">Manual Check-in</div>
              <div className="quick-action-desc">Search member by name</div>
            </div>
          </Link>
          <Link to="/staff/profile" className="quick-action">
            <div className="quick-action-icon">👤</div>
            <div>
              <div className="quick-action-text">My Profile</div>
              <div className="quick-action-desc">View & edit profile</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Pending Cash Panel */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">💵 Pending Cash Payments</h2>
        </div>
        <div className="card">
          <div className="activity-list">
            <div className="activity-item" style={{ justifyContent: 'space-between' }}>
              <div className="flex items-center" style={{ gap: '12px' }}>
                <div className="activity-dot warning" />
                <div>
                  <div className="activity-text"><strong>Anjef Dangol</strong> — Futsal Court A</div>
                  <div className="activity-time">6PM–7PM • Rs. 1,400 • Booked 2hrs ago</div>
                </div>
              </div>
              <div className="flex" style={{ gap: '8px' }}>
                <button className="btn btn-primary btn-sm">✓ Confirm</button>
                <button className="btn btn-ghost btn-sm">✗ Cancel</button>
              </div>
            </div>

            <div className="activity-item" style={{ justifyContent: 'space-between' }}>
              <div className="flex items-center" style={{ gap: '12px' }}>
                <div className="activity-dot warning" />
                <div>
                  <div className="activity-text"><strong>Sita Thapa</strong> — Swimming Adult Ticket</div>
                  <div className="activity-time">2PM Session • Rs. 250 • Booked 1hr ago</div>
                </div>
              </div>
              <div className="flex" style={{ gap: '8px' }}>
                <button className="btn btn-primary btn-sm">✓ Confirm</button>
                <button className="btn btn-ghost btn-sm">✗ Cancel</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default StaffDashboard