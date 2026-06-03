import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import {
  getDashboardStatsApi,
  getRecentActivityApi,
} from '../../reports/services/reports.api'
import PendingApprovalsWidget from '../components/PendingApprovalsWidgget'

const OwnerDashboard = () => {
  const [isLoading, setIsLoading] = useState(true)
  const [stats, setStats] = useState({
    monthlyRevenue     : 0,
    revenueChangePct   : 0,
    totalBookings      : 0,
    bookingsChangePct  : 0,
    activeMembers      : 0,
    newMembersThisMonth: 0,
    pendingCash        : 0,
    pendingApprovals   : 0,
    activeMemberships  : 0,
  })
  const [activity, setActivity] = useState([])
  
  const [livePendingCount, setLivePendingCount] = useState(stats.pendingApprovals)

useEffect(() => {
  setLivePendingCount(stats.pendingApprovals)
}, [stats.pendingApprovals])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, activityRes] = await Promise.allSettled([
          getDashboardStatsApi(),
          getRecentActivityApi(8),
        ])

        if (statsRes.status === 'fulfilled') {
          setStats(statsRes.value.data?.data ?? stats)
        }

        if (activityRes.status === 'fulfilled') {
          setActivity(activityRes.value.data?.data ?? [])
        }
      } catch (err) {
        console.error('Dashboard fetch failed', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    const diff = Date.now() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours   = Math.floor(diff / 3600000)
    const days    = Math.floor(diff / 86400000)

    if (minutes < 1)  return 'Just now'
    if (minutes < 60) return minutes + ' min ago'
    if (hours   < 24) return hours   + ' hr ago'
    if (days    < 7)  return days    + ' day' + (days > 1 ? 's' : '') + ' ago'
    return date.toLocaleDateString()
  }

  const renderChange = (pct) => {
    if (pct === 0) return null
    const isPositive = pct > 0
    return (
      <span className={'stat-change ' + (isPositive ? 'positive' : 'negative')}>
        {isPositive ? '↑' : '↓'} {Math.abs(pct)}%
      </span>
    )
  }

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

      {/* Stats Grid */}
      <div className="grid-4 mb-8">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Monthly Revenue</span>
            <span className="stat-value">
              {isLoading ? '—' : 'Rs. ' + (stats.monthlyRevenue ?? 0).toLocaleString()}
            </span>
            {!isLoading && renderChange(stats.revenueChangePct)}
          </div>
          <div className="stat-icon primary">💰</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Bookings This Month</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.totalBookings}
            </span>
            {!isLoading && renderChange(stats.bookingsChangePct)}
          </div>
          <div className="stat-icon info">📅</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Active Members</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.activeMembers}
            </span>
            {!isLoading && stats.newMembersThisMonth > 0 && (
              <span className="stat-change positive">
                ↑ {stats.newMembersThisMonth} new
              </span>
            )}
          </div>
          <div className="stat-icon success">👥</div>
        </div>

       <div className="stat-card">
  <div className="stat-info">
    <span className="stat-label">Pending Approvals</span>
    <span className="stat-value">
      {isLoading ? '—' : livePendingCount}
    </span>
    {!isLoading && livePendingCount > 0 && (
      <Link to="/owner/approvals" className="stat-change" style={{ color: 'var(--color-warning)' }}>
        Review →
      </Link>
    )}
  </div>
  <div className="stat-icon warning">⏳</div>
</div>
      </div>

      {/* Secondary Stats */}
      <div className="grid-3 mb-8">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Pending Cash Bookings</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.pendingCash}
            </span>
            {!isLoading && stats.pendingCash > 0 && (
              <Link to="/owner/payments" className="stat-change" style={{ color: 'var(--color-warning)' }}>
                Review →
              </Link>
            )}
          </div>
          <div className="stat-icon warning">💵</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Active Memberships</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.activeMemberships}
            </span>
          </div>
          <div className="stat-icon primary">🎟️</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">New Members This Month</span>
            <span className="stat-value">
              {isLoading ? '—' : stats.newMembersThisMonth}
            </span>
          </div>
          <div className="stat-icon info">✨</div>
        </div>
      </div>

      <PendingApprovalsWidget onCountChange={setLivePendingCount} />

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
          <Link to="/owner/reports/revenue" className="dash-section-action">
            View all →
          </Link>
        </div>

        <div className="card">
          {isLoading ? (
            <div className="flex-center p-8">
              <div className="spinner spinner-primary" style={{ width: 24, height: 24 }} />
            </div>
          ) : activity.length > 0 ? (
            <div className="activity-list">
              {activity.map((item, i) => (
                <div className="activity-item" key={i}>
                  <div className={'activity-dot ' + item.dotColor} />
                  <div>
                    <div
                      className="activity-text"
                      dangerouslySetInnerHTML={{
                        __html: item.message.replace(/—\s(.+?)(\s\(|$)/, '— <strong>$1</strong>$2'),
                      }}
                    />
                    <div className="activity-time">{formatTime(item.timestamp)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>📋</div>
              <p className="text-muted">No recent activity yet</p>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}

export default OwnerDashboard