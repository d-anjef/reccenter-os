import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import DashboardShell from '../../../components/layout/DashboardShell'
import axiosInstance from '../../../services/axiosInstance'
import './MemberDashboard.css'

const FACILITY_ICONS = {
  futsal: '⚽',
  swimming: '🏊',
  gym: '💪',
  cardio: '🏃',
  zumba: '💃',
}

const MemberDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentBookings, setRecent] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const bookingsRes = await axiosInstance.get('/bookings?limit=5&sort=-createdAt')
        const data = bookingsRes.data?.data
        const bookingsList = Array.isArray(data?.bookings) ? data.bookings : []

        setRecent(bookingsList)
        setStats({
          totalBookings: data?.meta?.totalCount ?? bookingsList.length,
          upcomingBookings: bookingsList.filter(
            (b) => b.status === 'confirmed' && new Date(b.date) >= new Date()
          ).length,
          activeMembership: false,
          attendanceThisMonth: bookingsList.filter((b) => b.status === 'completed').length,
        })
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error)
        setRecent([])
        setStats({
          totalBookings: 0,
          upcomingBookings: 0,
          activeMembership: false,
          attendanceThisMonth: 0,
        })
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <DashboardShell>
      <div className="member-dashboard">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              Welcome back, {user?.name?.split(' ')[0]} <span className="wave">👋</span>
            </h1>
            <p className="dashboard-subtitle">Here's what's happening today</p>
          </div>
          <Link to="/member/book" className="new-booking-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Booking
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard
            label="Total Bookings"
            value={stats?.totalBookings ?? 0}
            footer="All time"
            color="teal"
            isLoading={isLoading}
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            }
          />
          <StatCard
            label="Upcoming"
            value={stats?.upcomingBookings ?? 0}
            footer="Confirmed bookings"
            color="green"
            isLoading={isLoading}
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            }
          />
          <StatCard
            label="Attendance"
            value={stats?.attendanceThisMonth ?? 0}
            footer="This month"
            color="orange"
            isLoading={isLoading}
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            }
          />
          <StatCard
            label="Membership"
            value={
              <span className={`membership-pill ${stats?.activeMembership ? 'on' : 'off'}`}>
                {stats?.activeMembership ? 'Active' : 'Inactive'}
              </span>
            }
            footer={stats?.activeMembership ? 'Expires in 15 days' : 'View plans →'}
            footerLink={!stats?.activeMembership ? '/member/plans' : null}
            color="blue"
            isLoading={isLoading}
            valueClass="is-pill"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            }
          />
        </div>

        {/* Quick Actions */}
        <div className="dashboard-section">
          <h2 className="section-title">Quick Actions</h2>
          <div className="quick-actions-grid">
            <QuickAction
              to="/member/book"
              color="teal"
              title="Book Facility"
              desc="Reserve next session"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              }
            />
            <QuickAction
              to="/member/bookings"
              color="green"
              title="My Bookings"
              desc="View & manage"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                </svg>
              }
            />
            <QuickAction
              to="/member/plans"
              color="orange"
              title="Plans"
              desc="Explore packages"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              }
            />
            <QuickAction
              to="/member/payments"
              color="blue"
              title="Payments"
              desc="Receipts & invoices"
              icon={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="1" y="4" width="22" height="16" rx="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              }
            />
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Recent Bookings</h2>
            <Link to="/member/bookings" className="section-action">
              View all
            </Link>
          </div>

          {isLoading ? (
            <div className="bookings-skeleton">
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton-row" />
              ))}
            </div>
          ) : recentBookings.length > 0 ? (
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Facility</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>
                        <div className="booking-facility">
                          <div className="facility-icon">
                            {FACILITY_ICONS[booking.facilityId?.type] || '🏟️'}
                          </div>
                          <span className="facility-name">
                            {booking.facilityId?.name ?? 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="booking-date">{booking.date}</td>
                      <td>
                        <span className="time-badge">
                          {booking.startTime} - {booking.endTime}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge status-${booking.status}`}>
                          {booking.status === 'confirmed' && '✓ Confirmed'}
                          {booking.status === 'pending' && '⏳ Pending'}
                          {booking.status === 'pending_cash' && '💵 Pay at Counter'}
                          {booking.status === 'cancelled' && '✕ Cancelled'}
                          {!['confirmed', 'pending', 'pending_cash', 'cancelled'].includes(
                            booking.status
                          ) && booking.status}
                        </span>
                      </td>
                      <td>
                        <Link to={`/member/bookings/${booking._id}`} className="view-link">
                          View →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-bookings">
              <div className="empty-icon">📅</div>
              <h3>No bookings yet</h3>
              <p>Start by booking your first facility session</p>
              <Link to="/member/book" className="new-booking-btn">
                Book Now
              </Link>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}

const StatCard = ({ label, value, footer, color, icon, isLoading, valueClass = '', footerLink }) => (
  <div className={`stat-card stat-${color}`}>
    <div className="stat-top">
      <span className="stat-label">{label}</span>
      <div className="stat-icon">{icon}</div>
    </div>
    <div className={`stat-value ${valueClass}`}>
      {isLoading ? <div className="stat-skeleton" /> : value}
    </div>
    <div className="stat-footer">
      {footerLink ? (
        <Link to={footerLink} className="stat-link">
          {footer}
        </Link>
      ) : (
        <span>{footer}</span>
      )}
    </div>
  </div>
)

const QuickAction = ({ to, color, title, desc, icon }) => (
  <Link to={to} className={`action-card action-${color}`}>
    <div className="action-icon">{icon}</div>
    <h3 className="action-title">{title}</h3>
    <p className="action-desc">{desc}</p>
  </Link>
)

export default MemberDashboard