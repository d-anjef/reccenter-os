import { useState, useEffect }  from 'react'
import { Link }                 from 'react-router-dom'
import { useAuth }              from '../../../context/AuthContext'
import DashboardShell           from '../../../components/layout/DashboardShell'
import axiosInstance             from '../../../services/axiosInstance'
import '../../../components/layout/layout.styles.css'

const MemberDashboard = () => {
  const { user }                      = useAuth()
  const [stats, setStats]             = useState(null)
  const [recentBookings, setRecent]   = useState([])
  const [isLoading, setIsLoading]     = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookingsRes] = await Promise.allSettled([
          axiosInstance.get('/bookings?limit=5&sort=-createdAt'),
        ])

        if (bookingsRes.status === 'fulfilled') {
          setRecent(bookingsRes.value.data?.data?.bookings ?? [])
        }

        setStats({
          totalBookings     : bookingsRes.value?.data?.data?.meta?.totalCount ?? 0,
          upcomingBookings  : 3,
          activeMembership  : true,
          attendanceThisMonth: 12,
        })
      } catch {
        setStats({ totalBookings: 0, upcomingBookings: 0, activeMembership: false, attendanceThisMonth: 0 })
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <DashboardShell>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <Link to="/member/book" className="btn btn-primary">
          + Book Now
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid-4 mb-8">
        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Bookings</span>
            <span className="stat-value">
              {isLoading ? '—' : stats?.totalBookings ?? 0}
            </span>
          </div>
          <div className="stat-icon primary">📅</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Upcoming</span>
            <span className="stat-value">
              {isLoading ? '—' : stats?.upcomingBookings ?? 0}
            </span>
          </div>
          <div className="stat-icon info">⏰</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Membership</span>
            <span className="stat-value" style={{ fontSize: '18px' }}>
              {isLoading ? '—' : (
                <span className={stats?.activeMembership ? 'badge badge-success' : 'badge badge-danger'}>
                  {stats?.activeMembership ? 'Active' : 'Inactive'}
                </span>
              )}
            </span>
          </div>
          <div className="stat-icon success">🏆</div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <span className="stat-label">Attendance (Month)</span>
            <span className="stat-value">
              {isLoading ? '—' : stats?.attendanceThisMonth ?? 0}
            </span>
          </div>
          <div className="stat-icon warning">✅</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">Quick Actions</h2>
        </div>
        <div className="quick-actions">
          <Link to="/member/book" className="quick-action">
            <div className="quick-action-icon">⚽</div>
            <div>
              <div className="quick-action-text">Book Facility</div>
              <div className="quick-action-desc">Reserve a slot or class</div>
            </div>
          </Link>
          <Link to="/member/plans" className="quick-action">
            <div className="quick-action-icon">🏷️</div>
            <div>
              <div className="quick-action-text">View Plans</div>
              <div className="quick-action-desc">Explore membership plans</div>
            </div>
          </Link>
          <Link to="/member/payments" className="quick-action">
            <div className="quick-action-icon">💳</div>
            <div>
              <div className="quick-action-text">Payment History</div>
              <div className="quick-action-desc">View receipts & invoices</div>
            </div>
          </Link>
          <Link to="/member/profile" className="quick-action">
            <div className="quick-action-icon">👤</div>
            <div>
              <div className="quick-action-text">My Profile</div>
              <div className="quick-action-desc">Edit profile & QR code</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">Recent Bookings</h2>
          <Link to="/member/bookings" className="dash-section-action">
            View all →
          </Link>
        </div>

        <div className="card">
          {isLoading ? (
            <div className="flex-center p-8">
              <div className="spinner spinner-primary" style={{ width: 28, height: 28 }} />
            </div>
          ) : recentBookings.length > 0 ? (
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Facility</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>{booking.facilityId?.name ?? 'N/A'}</td>
                      <td>{booking.date}</td>
                      <td>{booking.startTime} – {booking.endTime}</td>
                      <td>
                        <span className={
                          'badge ' +
                          (booking.status === 'confirmed' ? 'badge-success' :
                           booking.status === 'pending'   ? 'badge-warning' :
                           booking.status === 'cancelled' ? 'badge-danger'  :
                           'badge-muted')
                        }>
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '40px' }}>
              <div className="empty-state-icon">📅</div>
              <p className="text-muted">No bookings yet</p>
              <Link to="/member/book" className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                Make your first booking
              </Link>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}

export default MemberDashboard