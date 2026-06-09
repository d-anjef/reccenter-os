import { useState, useEffect, useCallback } from 'react'
import { Link }           from 'react-router-dom'
import DashboardShell     from '../../../components/layout/DashboardShell'
import { getBookingsApi } from '../services/booking.api'
import {
  FutsalIcon, RepeatIcon, CalendarIcon,
  ClockIcon, ArrowRightIcon, PlusIcon,
} from '../components/BookingIcons'
import '../booking.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_META = {
  confirmed : { label: 'Confirmed', cls: 'bk-st-confirmed' },
  pending   : { label: 'Pending',   cls: 'bk-st-pending'   },
  cancelled : { label: 'Cancelled', cls: 'bk-st-cancelled' },
  completed : { label: 'Completed', cls: 'bk-st-completed' },
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const RecurringSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {[0,1,2,3].map((i) => (
      <div
        key={i}
        style={{
          height        : 110,
          borderRadius  : 12,
          background    : 'linear-gradient(90deg,#f5f5f5 25%,#fafafa 50%,#f5f5f5 75%)',
          backgroundSize: '800px 100%',
          animation     : `bk-shimmer 1.4s ease-in-out ${i * 80}ms infinite`,
        }}
      />
    ))}
  </div>
)

// ─── Recurring Booking Card ───────────────────────────────────────────────────

const RecurringCard = ({ booking }) => {
  const meta    = STATUS_META[booking.status] ?? { label: booking.status, cls: '' }
  const config  = booking.recurringConfig ?? {}
  const days    = config.daysOfWeek ?? []
  const slots   = config.slotsGenerated ?? 0
  const total   = config.totalSlots     ?? 0
  const pct     = total > 0 ? Math.round((slots / total) * 100) : 0

  return (
    <div
      className="bk-glass-card"
      style={{ animationDelay: '0ms' }}
    >
      {/* Top row */}
      <div className="bk-rc-top">
        <div className="bk-rc-identity">
          {/* Facility icon */}
          <div className="bk-facility-icon" style={{ width: 44, height: 44, flexShrink: 0 }}>
            <FutsalIcon />
          </div>

          <div className="bk-rc-info">
            <div className="bk-rc-name">
              {booking.facilityId?.name ?? 'Futsal Court'}
            </div>
            <div className="bk-rc-meta">
              <span className="bk-recurring-badge">
                <RepeatIcon />
                Recurring
              </span>
              <span className={`bk-status ${meta.cls}`}>{meta.label}</span>
            </div>
          </div>
        </div>

        <Link
          to={`/member/bookings/${booking._id}`}
          className="bk-view-link"
          style={{ flexShrink: 0, alignSelf: 'flex-start' }}
        >
          Details
          <ArrowRightIcon />
        </Link>
      </div>

      {/* Schedule row */}
      <div className="bk-rc-schedule">
        {/* Days */}
        <div className="bk-rc-item">
          <span className="bk-rc-item-label">Days</span>
          <div className="bk-rc-days">
            {['MON','TUE','WED','THU','FRI','SAT','SUN'].map((day) => (
              <span
                key={day}
                className={`bk-rc-day-chip${days.includes(day) ? ' active' : ''}`}
              >
                {day.slice(0, 2)}
              </span>
            ))}
          </div>
        </div>

        {/* Time */}
        {booking.startTime && (
          <div className="bk-rc-item">
            <span className="bk-rc-item-label">Time</span>
            <span className="bk-rc-item-value">
              <ClockIcon />
              {booking.startTime}
            </span>
          </div>
        )}

        {/* Date range */}
        <div className="bk-rc-item">
          <span className="bk-rc-item-label">Period</span>
          <span className="bk-rc-item-value">
            <CalendarIcon />
            {fmtDate(config.startDate)} → {fmtDate(config.endDate)}
          </span>
        </div>

        {/* Amount */}
        <div className="bk-rc-item">
          <span className="bk-rc-item-label">Total</span>
          <span className="bk-rc-item-value" style={{ fontWeight: 700, color: 'var(--bk-text)' }}>
            Rs {(booking.totalAmount ?? 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      {total > 0 && (
        <div className="bk-rc-progress-wrap">
          <div className="bk-rc-progress-header">
            <span className="bk-rc-progress-label">
              Sessions completed
            </span>
            <span className="bk-rc-progress-count">
              {slots} / {total}
            </span>
          </div>
          <div className="bk-rc-progress-track">
            <div
              className="bk-rc-progress-fill"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const FILTERS = [
  { value: 'all',       label: 'All'       },
  { value: 'confirmed', label: 'Active'    },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const MyRecurringBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { bookingType: 'futsal_recurring' }
      if (filter !== 'all') params.status = filter

      const res = await getBookingsApi(params)
      setBookings(res.data?.data?.bookings ?? [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { load() }, [load])

  // Summary stats
  const active    = bookings.filter((b) => b.status === 'confirmed').length
  const completed = bookings.filter((b) => b.status === 'completed').length
  const totalSessions = bookings.reduce((s, b) =>
    s + (b.recurringConfig?.totalSlots ?? 0), 0
  )

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="bk-page">

          {/* ── Header ── */}
          <div className="bk-header">
            <div className="bk-header-left">
              <span className="bk-eyebrow">My Account</span>
              <h1 className="bk-title">Recurring Bookings</h1>
              {!loading && (
                <p className="bk-subtitle">
                  {active} active · {totalSessions} total sessions scheduled
                </p>
              )}
            </div>
            <Link to="/member/book" className="bk-btn bk-btn-primary">
              <PlusIcon />
              New Booking
            </Link>
          </div>

          {/* ── KPI Row ── */}
          {!loading && bookings.length > 0 && (
            <div className="bk-rc-kpi-row">
              <div className="bk-rc-kpi">
                <span className="bk-rc-kpi-label">Active Series</span>
                <span className="bk-rc-kpi-value">{active}</span>
              </div>
              <div className="bk-rc-kpi">
                <span className="bk-rc-kpi-label">Total Sessions</span>
                <span className="bk-rc-kpi-value">{totalSessions}</span>
              </div>
              <div className="bk-rc-kpi">
                <span className="bk-rc-kpi-label">Completed</span>
                <span className="bk-rc-kpi-value">{completed}</span>
              </div>
            </div>
          )}

          {/* ── Filters ── */}
          <div className="bk-filter-bar">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={`bk-filter-btn${filter === f.value ? ' active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Content ── */}
          {loading ? (
            <RecurringSkeleton />
          ) : bookings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {bookings.map((b) => (
                <RecurringCard key={b._id} booking={b} />
              ))}
            </div>
          ) : (
            <div className="bk-empty">
              <div className="bk-empty-icon"><RepeatIcon /></div>
              <div className="bk-empty-title">No recurring bookings</div>
              <div className="bk-empty-desc">
                Book a recurring futsal slot to lock in your weekly game
                and save 10% on every session.
              </div>
              <Link
                to="/member/book"
                className="bk-btn bk-btn-primary"
                style={{ marginTop: 12 }}
              >
                <PlusIcon />
                Book Recurring Slot
              </Link>
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MyRecurringBookings