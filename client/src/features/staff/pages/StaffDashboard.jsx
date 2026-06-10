import { useState, useEffect, useCallback } from 'react'
import { Link }            from 'react-router-dom'
import { useAuth }         from '../../../context/AuthContext'
import DashboardShell      from '../../../components/layout/DashboardShell'
import {
  getTodayBookingsApi,
  getPendingCashApi,
  getPendingApprovalsApi,
} from '../services/staff.api'
import { getPendingBankTransfersApi } from '../../payment/services/payment.api'
import { getEventsApi }    from '../../event/services/event.api'
import {
  QrIcon, SearchCheckIcon, CashIcon, BankIcon,
  UserCheckIcon, TrophyIcon, CalendarIcon, CheckIcon,
  getFacilityIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

// ─── Status labels ────────────────────────────────────────────────────────────

const STATUS_LABELS = {
  confirmed                : 'Confirmed',
  pending                  : 'Pending',
  pending_cash             : 'Pay at Counter',
  pending_bank_verification: 'Bank Pending',
  completed                : 'Completed',
  cancelled                : 'Cancelled',
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = ({ color, label, value, hint, Icon, loading, to }) => {
  const Wrap = to ? Link : 'div'
  return (
    <Wrap to={to} className={`st-stat st-stat-${color}`}>
      <div className="st-stat-top">
        <span className="st-stat-label">{label}</span>
        <div className="st-stat-icon-wrap">
          <Icon />
        </div>
      </div>
      <div className="st-stat-value">
        {loading ? <div className="st-stat-skel" /> : value}
      </div>
      <div className="st-stat-hint">{hint}</div>
    </Wrap>
  )
}

// ─── Action Card ──────────────────────────────────────────────────────────────

const ActionCard = ({ to, title, desc, Icon }) => (
  <Link to={to} className="st-action">
    <div className="st-action-icon">
      <Icon />
    </div>
    <h3>{title}</h3>
    <p>{desc}</p>
  </Link>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const StaffDashboard = () => {
  const { user } = useAuth()

  const [stats, setStats] = useState({
    todayBookings       : 0,
    pendingCash         : 0,
    pendingApprovals    : 0,
    pendingBankTransfers: 0,
    confirmed           : 0,
  })
  const [todayList,   setTodayList]   = useState([])
  const [todayEvents, setTodayEvents] = useState([])
  const [loading,     setLoading]     = useState(true)

  const load = useCallback(async () => {
    const today = new Date().toISOString().split('T')[0]
    try {
      const [
        bookingsRes,
        cashRes,
        approvalsRes,
        bankRes,
        eventsRes,
      ] = await Promise.allSettled([
        getTodayBookingsApi(today),
        getPendingCashApi({ limit: 1 }),
        getPendingApprovalsApi({ limit: 1 }),
        getPendingBankTransfersApi({ limit: 1 }),
        getEventsApi({ from: today, to: today, includeAll: true }),
      ])

      const bookings = bookingsRes.status === 'fulfilled'
        ? bookingsRes.value.data?.data?.bookings ?? []
        : []

      const events = eventsRes.status === 'fulfilled'
        ? (eventsRes.value.data?.data?.events ?? [])
            .filter((e) => ['ongoing', 'scheduled'].includes(e.status))
        : []

      setTodayList(bookings.slice(0, 5))
      setTodayEvents(events)
      setStats({
        todayBookings: bookings.length,
        confirmed    : bookings.filter((b) => b.status === 'confirmed').length,
        pendingCash  : cashRes.status === 'fulfilled'
          ? cashRes.value.data?.data?.meta?.totalCount ?? 0
          : 0,
        pendingApprovals: approvalsRes.status === 'fulfilled'
          ? approvalsRes.value.data?.data?.meta?.totalCount ?? 0
          : 0,
        pendingBankTransfers: bankRes.status === 'fulfilled'
          ? bankRes.value.data?.data?.meta?.totalCount ?? 0
          : 0,
      })
    } catch (e) {
      console.error('[StaffDashboard]', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const firstName = user?.name?.split(' ')[0] ?? 'there'

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          {/* ── Header ── */}
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">
                Hi, {firstName}
                <span className="st-wave">👋</span>
              </h1>
              <p className="st-subtitle">
                Here's what's happening at the center today
              </p>
            </div>
            <Link to="/staff/scanner" className="st-cta-btn">
              <QrIcon />
              Scan QR
            </Link>
          </div>

          {/* ── Event Banner ── */}
          {todayEvents.length > 0 && (
            <div className="st-event-banner">
              <div className="st-event-banner-icon">
                <TrophyIcon />
              </div>
              <div className="st-event-banner-text">
                <strong>
                  {todayEvents.length === 1
                    ? `Event today: ${todayEvents[0].name}`
                    : `${todayEvents.length} events scheduled today`
                  }
                </strong>
                <p>
                  {todayEvents.length === 1 ? (
                    <>
                      {todayEvents[0].facilityId?.name ?? 'Facility'}
                      {todayEvents[0].blockType === 'time_range'
                        ? ` · ${todayEvents[0].startTime} – ${todayEvents[0].endTime}`
                        : ' · All day'
                      }
                    </>
                  ) : (
                    <>
                      {todayEvents.map((e) => e.facilityId?.name).filter(Boolean).join(', ')}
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

          {/* ── Stats Grid ── */}
          <div className="st-stats-grid">
            <StatCard
              color="teal"
              label="Today's Bookings"
              value={stats.todayBookings}
              hint="All facilities"
              loading={loading}
              Icon={CalendarIcon}
              to="/staff/today"
            />
            <StatCard
              color="green"
              label="Confirmed"
              value={stats.confirmed}
              hint="Ready for check-in"
              loading={loading}
              Icon={CheckIcon}
            />
            <StatCard
              color="orange"
              label="Pending Cash"
              value={stats.pendingCash}
              hint="Awaiting payment"
              loading={loading}
              Icon={CashIcon}
              to="/staff/pending-payments"
            />
            <StatCard
              color="blue"
              label="Bank Transfers"
              value={stats.pendingBankTransfers}
              hint="Need verification"
              loading={loading}
              Icon={BankIcon}
              to="/staff/pending-payments"
            />
          </div>

          {/* ── Quick Actions ── */}
          <h2 className="st-section-title">Quick Actions</h2>
          <div className="st-actions-grid">
            <ActionCard
              to="/staff/scanner"
              title="Scan QR"
              desc="Camera check-in"
              Icon={QrIcon}
            />
            <ActionCard
              to="/staff/check-in"
              title="Manual Check-in"
              desc="Search & verify"
              Icon={SearchCheckIcon}
            />
            <ActionCard
              to="/staff/pending-cash"
              title="Confirm Cash"
              desc="Verify payments"
              Icon={CashIcon}
            />
            <ActionCard
              to="/staff/bank-transfers"
              title="Bank Transfers"
              desc="Verify proofs"
              Icon={BankIcon}
            />
            <ActionCard
              to="/staff/approvals"
              title="Approvals"
              desc="Review members"
              Icon={UserCheckIcon}
            />
            <ActionCard
              to="/staff/events"
              title="Events"
              desc="Tournaments & blocks"
              Icon={TrophyIcon}
            />
          </div>

          {/* ── Today's Bookings Preview ── */}
          <div className="st-section-head">
            <h2 className="st-section-title-inline">Upcoming Today</h2>
            <Link to="/staff/today" className="st-section-link">
              View all →
            </Link>
          </div>

          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
          ) : todayList.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><CalendarIcon /></div>
              <h3>No bookings today</h3>
              <p>Today's bookings will appear here as they're made.</p>
            </div>
          ) : (
            <div className="st-mini-table">
              {todayList.map((b) => {
                const Icon = getFacilityIcon(b.facilityId?.type)
                return (
                  <div key={b._id} className="st-mini-row">
                    <div className="st-mini-icon">
                      <Icon />
                    </div>
                    <div className="st-mini-info">
                      <strong>{b.memberId?.name ?? 'Walk-in'}</strong>
                      <span>
                        {b.facilityId?.name}
                        {b.startTime && ` · ${b.startTime}`}
                      </span>
                    </div>
                    <span className={`st-status st-st-${b.status}`}>
                      {STATUS_LABELS[b.status] ?? b.status}
                    </span>
                  </div>
                )
              })}
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default StaffDashboard