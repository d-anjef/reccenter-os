import { useState, useEffect, useCallback } from 'react'
import { Link }          from 'react-router-dom'
import { useAuth }       from '../../../context/AuthContext'
import DashboardShell    from '../../../components/layout/DashboardShell'
import axiosInstance     from '../../../services/axiosInstance'
import {
  getFacilityIcon,
  CalendarIcon, ClockIcon, PlusIcon,
  RepeatIcon, StarIcon, GiftIcon,
} from '../../booking/components/BookingIcons'
import './MemberDashboard.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const getTodayGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const STATUS_LABELS = {
  confirmed                : 'Confirmed',
  pending                  : 'Pending',
  pending_cash             : 'Pay at Counter',
  pending_bank_verification: 'Bank Pending',
  completed                : 'Completed',
  cancelled                : 'Cancelled',
  refunded                 : 'Refunded',
}

const STATUS_CLS = {
  confirmed                : 'status-confirmed',
  pending                  : 'status-pending',
  pending_cash             : 'status-pending_cash',
  pending_bank_verification: 'status-pending_bank_verification',
  completed                : 'status-completed',
  cancelled                : 'status-cancelled',
}

// ─── Quick action config ──────────────────────────────────────────────────────

const QUICK_ACTIONS = [
  {
    to   : '/member/book',
    title: 'Book Facility',
    desc : 'Reserve your next session',
    Icon : CalendarIcon,
  },
  {
    to   : '/member/bookings',
    title: 'My Bookings',
    desc : 'View and manage bookings',
    Icon : RepeatIcon,
  },
  {
    to   : '/member/plans',
    title: 'Plans',
    desc : 'Explore membership packages',
    Icon : StarIcon,
  },
  {
    to   : '/member/loyalty',
    title: 'Rewards',
    desc : 'Track your free games',
    Icon : GiftIcon,
  },
]

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const StatSkeleton = () => (
  <div className="stat-card">
    <div className="stat-top">
      <div className="stat-skeleton" style={{ width: 80, height: 11 }} />
      <div className="stat-skeleton" style={{ width: 30, height: 30, borderRadius: 7 }} />
    </div>
    <div className="stat-skeleton" style={{ width: 64, height: 28, marginTop: 4 }} />
    <div className="stat-skeleton" style={{ width: 80, height: 11, marginTop: 6 }} />
  </div>
)

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = ({
  label, value, footer, colorCls,
  Icon, isLoading, footerLink, valueClass = '',
}) => (
  <div className={`stat-card ${colorCls}`}>
    <div className="stat-top">
      <span className="stat-label">{label}</span>
      <div className="stat-icon">
        <Icon />
      </div>
    </div>
    <div className={`stat-value ${valueClass}`}>
      {isLoading
        ? <div className="stat-skeleton" style={{ width: 64, height: 28 }} />
        : value
      }
    </div>
    <div className="stat-footer">
      {footerLink
        ? <Link to={footerLink} className="stat-link">{footer}</Link>
        : <span>{footer}</span>
      }
    </div>
  </div>
)

// ─── Quick Action Card ────────────────────────────────────────────────────────

const QuickAction = ({ to, title, desc, Icon }) => (
  <Link to={to} className="action-card">
    <div className="action-icon">
      <Icon />
    </div>
    <h3 className="action-title">{title}</h3>
    <p className="action-desc">{desc}</p>
  </Link>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const MemberDashboard = () => {
  const { user } = useAuth()

  const [stats, setStats]         = useState(null)
  const [recentBookings, setRecent] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const res  = await axiosInstance.get('/bookings?limit=5&sort=-createdAt')
      const data = res.data?.data
      const list = Array.isArray(data?.bookings) ? data.bookings : []

      setRecent(list)
      setStats({
        totalBookings      : data?.meta?.totalCount ?? list.length,
        upcomingBookings   : list.filter(
          (b) => b.status === 'confirmed' && new Date(b.date) >= new Date()
        ).length,
        activeMembership   : false,  // override from membership API if available
        attendanceThisMonth: list.filter((b) => b.status === 'completed').length,
      })
    } catch {
      setRecent([])
      setStats({
        totalBookings: 0, upcomingBookings: 0,
        activeMembership: false, attendanceThisMonth: 0,
      })
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const firstName = user?.name?.split(' ')[0] ?? 'there'

  return (
    <DashboardShell>
      <div className="member-dashboard">

        {/* ── Header ── */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">
              {getTodayGreeting()}, {firstName} 👋
            </h1>
            <p className="dashboard-subtitle">
              Here's what's happening with your account
            </p>
          </div>
          <Link to="/member/book" className="new-booking-btn">
            <PlusIcon />
            New Booking
          </Link>
        </div>

        {/* ── Stats Grid ── */}
        <div className="stats-grid">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                label="Total Bookings"
                value={stats?.totalBookings ?? 0}
                footer="All time"
                colorCls="stat-teal"
                Icon={CalendarIcon}
                isLoading={false}
              />
              <StatCard
                label="Upcoming"
                value={stats?.upcomingBookings ?? 0}
                footer="Confirmed sessions"
                colorCls="stat-green"
                Icon={ClockIcon}
                isLoading={false}
              />
              <StatCard
                label="Attendance"
                value={stats?.attendanceThisMonth ?? 0}
                footer="Completed this month"
                colorCls="stat-orange"
                Icon={RepeatIcon}
                isLoading={false}
              />
              <StatCard
                label="Membership"
                value={
                  <span className={`membership-pill ${stats?.activeMembership ? 'on' : 'off'}`}>
                    {stats?.activeMembership ? 'Active' : 'Inactive'}
                  </span>
                }
                footer={stats?.activeMembership ? 'View membership' : 'Browse plans →'}
                footerLink={stats?.activeMembership ? '/member/membership' : '/member/plans'}
                colorCls="stat-blue"
                Icon={StarIcon}
                isLoading={false}
                valueClass="is-pill"
              />
            </>
          )}
        </div>

        {/* ── Quick Actions ── */}
        <div className="dashboard-section">
          <h2 className="section-title">Quick Actions</h2>
          <div className="quick-actions-grid">
            {QUICK_ACTIONS.map((action) => (
              <QuickAction key={action.to} {...action} />
            ))}
          </div>
        </div>

        {/* ── Recent Bookings ── */}
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Recent Bookings</h2>
            <Link to="/member/bookings" className="section-action">
              View all →
            </Link>
          </div>

          {isLoading ? (
            <div className="bookings-skeleton">
              {[0,1,2].map((i) => (
                <div
                  key={i}
                  className="skeleton-row"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
          ) : recentBookings.length > 0 ? (
            <div className="bookings-table-wrapper">
              <div style={{ overflowX: 'auto' }}>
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
                    {recentBookings.map((booking) => {
                      const Icon = getFacilityIcon(booking.facilityId?.type)
                      return (
                        <tr key={booking._id}>
                          <td>
                            <div className="booking-facility">
                              <div className="facility-icon">
                                <Icon />
                              </div>
                              <span className="facility-name">
                                {booking.facilityId?.name ?? 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td className="booking-date">
                            {fmtDate(booking.date)}
                          </td>
                          <td>
                            <span className="time-badge">
                              {booking.startTime
                                ? `${booking.startTime}${booking.endTime ? ` – ${booking.endTime}` : ''}`
                                : '—'
                              }
                            </span>
                          </td>
                          <td>
                            <span className={`status-badge ${STATUS_CLS[booking.status] ?? ''}`}>
                              {STATUS_LABELS[booking.status] ?? booking.status}
                            </span>
                          </td>
                          <td>
                            <Link
                              to={`/member/bookings/${booking._id}`}
                              className="view-link"
                            >
                              View →
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="empty-bookings">
              <div className="empty-icon">
                <CalendarIcon />
              </div>
              <h3>No bookings yet</h3>
              <p>Start by booking your first facility session</p>
              <Link to="/member/book" className="new-booking-btn" style={{ marginTop: 8 }}>
                <PlusIcon />
                Book Now
              </Link>
            </div>
          )}
        </div>

      </div>
    </DashboardShell>
  )
}

export default MemberDashboard