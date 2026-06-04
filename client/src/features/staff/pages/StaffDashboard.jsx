import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  getTodayBookingsApi,
  getPendingCashApi,
  getPendingApprovalsApi,
} from '../services/staff.api'
import { getPendingBankTransfersApi } from '../../payment/services/payment.api'
import { getEventsApi } from '../../event/services/event.api'
import '../styles/staff.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', swimming: '🏊', gym: '💪', cardio: '🏃', zumba: '💃',
}

const StaffDashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    todayBookings: 0,
    pendingCash: 0,
    pendingApprovals: 0,
    pendingBankTransfers: 0,
    confirmed: 0,
  })
  const [todayList, setTodayList] = useState([])
  const [todayEvents, setTodayEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const today = new Date().toISOString().split('T')[0]
      try {
        const [bookingsRes, cashRes, approvalsRes, bankRes, eventsRes] =
          await Promise.allSettled([
            getTodayBookingsApi(today),
            getPendingCashApi({ limit: 1 }),
            getPendingApprovalsApi({ limit: 1 }),
            getPendingBankTransfersApi({ limit: 1 }),
            getEventsApi({ from: today, to: today, includeAll: true }),
          ])

        const bookings =
          bookingsRes.status === 'fulfilled'
            ? bookingsRes.value.data?.data?.bookings || []
            : []

        const events =
          eventsRes.status === 'fulfilled'
            ? (eventsRes.value.data?.data?.events || []).filter(
                (e) => e.status === 'ongoing' || e.status === 'scheduled'
              )
            : []

        setTodayList(bookings.slice(0, 5))
        setTodayEvents(events)
        setStats({
          todayBookings: bookings.length,
          confirmed: bookings.filter((b) => b.status === 'confirmed').length,
          pendingCash:
            cashRes.status === 'fulfilled'
              ? cashRes.value.data?.data?.meta?.totalCount || 0
              : 0,
          pendingApprovals:
            approvalsRes.status === 'fulfilled'
              ? approvalsRes.value.data?.data?.meta?.totalCount || 0
              : 0,
          pendingBankTransfers:
            bankRes.status === 'fulfilled'
              ? bankRes.value.data?.data?.meta?.totalCount || 0
              : 0,
        })
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <DashboardShell>
      <div className="st-page">
        {/* Header */}
        <div className="st-header">
          <div>
            <h1 className="st-title">
              Hi, {user?.name?.split(' ')[0]} <span className="st-wave">👋</span>
            </h1>
            <p className="st-subtitle">Here's what's happening at the center today</p>
          </div>
          <Link to="/staff/scanner" className="st-cta-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
              <rect x="14" y="14" width="3" height="3" />
              <rect x="18" y="18" width="3" height="3" />
            </svg>
            Scan QR
          </Link>
        </div>

        {/* ⭐ NEW: Today's Events Banner */}
        {todayEvents.length > 0 && (
          <div className="st-event-banner">
            <div className="st-event-banner-icon">🎪</div>
            <div className="st-event-banner-text">
              <strong>
                {todayEvents.length === 1
                  ? `Event today: ${todayEvents[0].name}`
                  : `${todayEvents.length} events scheduled today`}
              </strong>
              <p>
                {todayEvents.length === 1 ? (
                  <>
                    {todayEvents[0].facilityId?.name || 'Facility'}
                    {todayEvents[0].blockType === 'time_range'
                      ? ` · ${todayEvents[0].startTime} – ${todayEvents[0].endTime}`
                      : ' · All day'}
                  </>
                ) : (
                  <>
                    {todayEvents
                      .map((e) => e.facilityId?.name)
                      .filter(Boolean)
                      .join(', ')}
                    {' '}may be reserved
                  </>
                )}
              </p>
            </div>
            <Link to="/staff/events" className="st-event-banner-link">
              View →
            </Link>
          </div>
        )}

        {/* Stats */}
        <div className="st-stats-grid">
          <StatCard
            color="teal"
            label="Today's Bookings"
            value={stats.todayBookings}
            hint="All facilities"
            loading={loading}
            icon="📅"
            to="/staff/today"
          />
          <StatCard
            color="green"
            label="Confirmed"
            value={stats.confirmed}
            hint="Ready for check-in"
            loading={loading}
            icon="✓"
          />
          <StatCard
            color="orange"
            label="Pending Cash"
            value={stats.pendingCash}
            hint="Awaiting payment"
            loading={loading}
            icon="💵"
            to="/staff/pending-cash"
          />
          <StatCard
            color="blue"
            label="Bank Transfers"
            value={stats.pendingBankTransfers}
            hint="Need verification"
            loading={loading}
            icon="🏦"
            to="/staff/bank-transfers"
          />
        </div>

        {/* Quick Actions */}
        <h2 className="st-section-title">Quick Actions</h2>
        <div className="st-actions-grid">
          <ActionCard to="/staff/scanner" color="teal" title="Scan QR" desc="Camera check-in"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
                <rect x="14" y="14" width="3" height="3" />
                <rect x="18" y="18" width="3" height="3" />
              </svg>
            }
          />
          <ActionCard to="/staff/check-in" color="green" title="Manual Check-in" desc="Search & verify"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            }
          />
          <ActionCard to="/staff/pending-cash" color="orange" title="Confirm Cash" desc="Verify payments"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
            }
          />
          <ActionCard to="/staff/bank-transfers" color="blue" title="Bank Transfers" desc="Verify proofs"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v3M12 14v3M16 14v3" />
              </svg>
            }
          />
          <ActionCard to="/staff/approvals" color="orange" title="Approvals" desc="Review members"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            }
          />
          {/* ⭐ NEW: Events shortcut */}
          <ActionCard to="/staff/events" color="purple" title="Events" desc="Tournaments & blocks"
            icon={
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
                <circle cx="12" cy="16" r="2" />
              </svg>
            }
          />
        </div>

        {/* Today's bookings preview */}
        <div className="st-section-head">
          <h2 className="st-section-title-inline">Upcoming Today</h2>
          <Link to="/staff/today" className="st-section-link">View all →</Link>
        </div>

        {loading ? (
          <div className="st-skeleton-list">
            {[1, 2, 3].map((i) => <div key={i} className="st-skeleton-row" />)}
          </div>
        ) : todayList.length === 0 ? (
          <div className="st-empty">
            <div className="st-empty-icon">📅</div>
            <h3>No bookings today</h3>
            <p>Today's bookings will appear here</p>
          </div>
        ) : (
          <div className="st-mini-table">
            {todayList.map((b) => (
              <div key={b._id} className="st-mini-row">
                <div className="st-mini-icon">
                  {FACILITY_ICONS[b.facilityId?.type] || '🏟️'}
                </div>
                <div className="st-mini-info">
                  <strong>{b.memberId?.name || 'Walk-in'}</strong>
                  <span>{b.facilityId?.name} · {b.startTime}</span>
                </div>
                <span className={`st-status st-st-${b.status}`}>
                  {b.status === 'confirmed' && '✓ Confirmed'}
                  {b.status === 'pending_cash' && '💵 Pay at Counter'}
                  {b.status === 'pending_bank_verification' && '🏦 Bank Pending'}
                  {b.status === 'pending' && '⏳ Pending'}
                  {!['confirmed', 'pending', 'pending_cash', 'pending_bank_verification'].includes(b.status) && b.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

const StatCard = ({ color, label, value, hint, icon, loading, to }) => {
  const Wrap = to ? Link : 'div'
  return (
    <Wrap to={to} className={`st-stat st-stat-${color}`}>
      <div className="st-stat-top">
        <span className="st-stat-label">{label}</span>
        <span className="st-stat-emoji">{icon}</span>
      </div>
      <div className="st-stat-value">
        {loading ? <div className="st-stat-skel" /> : value}
      </div>
      <div className="st-stat-hint">{hint}</div>
    </Wrap>
  )
}

const ActionCard = ({ to, color, title, desc, icon }) => (
  <Link to={to} className={`st-action st-action-${color}`}>
    <div className="st-action-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{desc}</p>
  </Link>
)

export default StaffDashboard