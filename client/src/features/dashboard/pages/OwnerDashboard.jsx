import { useState, useEffect }  from 'react'
import { Link }                 from 'react-router-dom'
import { useAuth }              from '../../../context/AuthContext'
import DashboardShell           from '../../../components/layout/DashboardShell'
import axiosInstance             from '../../../services/axiosInstance'

const OwnerDashboard = () => {
  const { user }                  = useAuth()
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats]         = useState({
    totalRevenue  : 0,
    totalBookings : 0,
    activeMembers : 0,
    pendingCash   : 0,
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes] = await Promise.allSettled([
          axiosInstance.get('/bookings?limit=1'),
        ])

        setStats({
          totalRevenue : 125000,
          totalBookings: bookingsRes.value?.data?.data?.meta?.totalCount ?? 0,
          activeMembers: 48,
          pendingCash  : 5,
        })
      } catch {
        // use defaults
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Owner Dashboard</h1>
        <div className="flex" style={{ gap: '8px' }}>
          <Link to="/owner/facilities" className="btn btn-ghost btn-sm">
            Manage Facilities
          </Link>
          <Link to="/owner/settings" className="btn btn-primary btn-sm">
            Center Settings
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-8">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Monthly Revenue</span>
            <span className="stat-value">
              {isLoading ? '—' : 'Rs. ' + stats.totalRevenue.toLocaleString()}
            </span>
            <span className="stat-change positive">↑ 12.5%</span>
          </div>
          <div className="stat-icon primary">💰</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Bookings</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.totalBookings}
            </span>
            <span className="stat-change positive">↑ 8.2%</span>
          </div>
          <div className="stat-icon info">📅</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Active Members</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.activeMembers}
            </span>
            <span className="stat-change positive">↑ 5</span>
          </div>
          <div className="stat-icon success">👥</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending Cash</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.pendingCash}
            </span>
          </div>
          <div className="stat-icon warning">💵</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">Quick Actions</h2>
        </div>
        <div className="quick-actions">
          <Link to="/owner/facilities" className="quick-action">
            <div className="quick-action-icon">🏟️</div>
            <div>
              <div className="quick-action-text">Facilities</div>
              <div className="quick-action-desc">Add or edit facilities</div>
            </div>
          </Link>
          <Link to="/owner/members" className="quick-action">
            <div className="quick-action-icon">👥</div>
            <div>
              <div className="quick-action-text">Members</div>
              <div className="quick-action-desc">View all members</div>
            </div>
          </Link>
          <Link to="/owner/reports/revenue" className="quick-action">
            <div className="quick-action-icon">📊</div>
            <div>
              <div className="quick-action-text">Reports</div>
              <div className="quick-action-desc">Revenue & analytics</div>
            </div>
          </Link>
          <Link to="/owner/plans" className="quick-action">
            <div className="quick-action-icon">🏷️</div>
            <div>
              <div className="quick-action-text">Plans</div>
              <div className="quick-action-desc">Manage membership plans</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">Recent Activity</h2>
        </div>
        <div className="card">
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-dot success" />
              <div>
                <div className="activity-text">New member registered — <strong>Sita Thapa</strong></div>
                <div className="activity-time">2 hours ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot info" />
              <div>
                <div className="activity-text">Futsal Court A booked — 6PM slot</div>
                <div className="activity-time">3 hours ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot warning" />
              <div>
                <div className="activity-text">Cash payment pending — <strong>Ram Sharma</strong> (Rs. 1400)</div>
                <div className="activity-time">4 hours ago</div>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot success" />
              <div>
                <div className="activity-text">Membership renewed — <strong>Anjef Dangol</strong> (Monthly Gym)</div>
                <div className="activity-time">5 hours ago</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default OwnerDashboard