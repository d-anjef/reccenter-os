import { useState, useEffect, useCallback, useMemo } from 'react'
import { Link }            from 'react-router-dom'
import DashboardShell      from '../../../components/layout/DashboardShell'
import { getTodayBookingsApi } from '../services/staff.api'
import CheckInModal        from '../components/CheckInModal'
import {
  CheckIcon, CalendarIcon, CashIcon,
  getFacilityIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const DATE_RANGES = [
  { value: 'today',    label: 'Today'        },
  { value: 'week',     label: 'This Week'    },
  { value: 'month',    label: 'This Month'   },
  { value: 'upcoming', label: 'All Upcoming' },
  { value: 'custom',   label: 'Custom Date'  },
]

const STATUS_FILTERS = [
  { value: 'all',          label: 'All'             },
  { value: 'confirmed',    label: 'Confirmed'       },
  { value: 'pending',      label: 'Pending'         },
  { value: 'pending_cash', label: 'Pay at Counter'  },
]

const STATUS_LABELS = {
  confirmed                : 'Confirmed',
  pending                  : 'Pending',
  pending_cash             : 'Pay at Counter',
  pending_bank_verification: 'Bank Pending',
  completed                : 'Completed',
  cancelled                : 'Cancelled',
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

const toISO = (d) => d.toISOString().split('T')[0]

const getRangeParams = (range, customDate) => {
  const today = new Date()
  const todayStr = toISO(today)

  switch (range) {
    case 'today':
      return { date: todayStr }

    case 'week': {
      const end = new Date(today)
      end.setDate(end.getDate() + 6)
      return { from: todayStr, to: toISO(end) }
    }

    case 'month': {
      const end = new Date(today)
      end.setDate(end.getDate() + 29)
      return { from: todayStr, to: toISO(end) }
    }

    case 'upcoming': {
      const end = new Date(today)
      end.setFullYear(end.getFullYear() + 1)
      return { from: todayStr, to: toISO(end) }
    }

    case 'custom':
      return { date: customDate || todayStr }

    default:
      return { date: todayStr }
  }
}

const getRangeLabel = (range, customDate, count) => {
  const today = new Date()
  const todayStr = toISO(today)

  switch (range) {
    case 'today':    return `${count} booking${count !== 1 ? 's' : ''} today`
    case 'week':     return `${count} booking${count !== 1 ? 's' : ''} this week`
    case 'month':    return `${count} booking${count !== 1 ? 's' : ''} this month`
    case 'upcoming': return `${count} upcoming booking${count !== 1 ? 's' : ''}`
    case 'custom':
      return customDate === todayStr
        ? `${count} booking${count !== 1 ? 's' : ''} today`
        : `${count} booking${count !== 1 ? 's' : ''} on ${customDate}`
    default:         return ''
  }
}

// ─── Booking Card ─────────────────────────────────────────────────────────────

const BookingCard = ({ booking, onCheckIn, showDate }) => {
  const Icon       = getFacilityIcon(booking.facilityId?.type)
  const canCheckIn = booking.status === 'confirmed'
  const isCash     = booking.status === 'pending_cash'

  return (
    <div className={`st-booking-card status-${booking.status}`}>
      <div className="st-booking-time">
        <div className="st-booking-time-main">
          {booking.startTime || '—'}
        </div>
        {showDate && (
          <div className="st-booking-time-sub">{booking.date}</div>
        )}
        {!showDate && booking.endTime && (
          <div className="st-booking-time-sub">{booking.endTime}</div>
        )}
      </div>

      <div className="st-booking-info">
        <div className="st-booking-row">
          <Icon />
          {booking.facilityId?.name ?? 'Facility'}
        </div>
        <div className="st-booking-member">
          <strong style={{ color: 'var(--st-text-2)', fontWeight: 500 }}>
            {booking.memberId?.name ?? 'Walk-in'}
          </strong>
          {booking.memberId?.phone && (
            <span className="st-booking-phone">· {booking.memberId.phone}</span>
          )}
        </div>
        <span className={`st-status st-st-${booking.status}`}>
          {STATUS_LABELS[booking.status] ?? booking.status}
        </span>
      </div>

      {(canCheckIn || isCash) && (
        <div className="st-booking-actions">
          {canCheckIn && (
            <button className="st-btn st-btn-success" onClick={onCheckIn}>
              <CheckIcon />
              Check-in
            </button>
          )}
          {isCash && (
            <Link to="/staff/pending-cash" className="st-btn st-btn-warning">
              <CashIcon />
              Rs {booking.remainingAmount ?? booking.amountPaid}
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TodaysBookings = () => {
  const today = toISO(new Date())

  const [range,          setRange]          = useState('today')
  const [customDate,     setCustomDate]     = useState(today)
  const [bookings,       setBookings]       = useState([])
  const [statusFilter,   setStatusFilter]   = useState('all')
  const [loading,        setLoading]        = useState(true)
  const [checkInTarget,  setCheckInTarget]  = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = getRangeParams(range, customDate)
      const res = await getTodayBookingsApi(params)
      setBookings(res.data?.data?.bookings ?? [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [range, customDate])

  useEffect(() => { load() }, [load])

  // Filter by status + sort by date asc, then startTime asc
  const filtered = useMemo(() => {
    const list = statusFilter === 'all'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter)

    return [...list].sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1
      return (a.startTime ?? '').localeCompare(b.startTime ?? '')
    })
  }, [bookings, statusFilter])

  // Show date column when range spans multiple days
  const showDate = range !== 'today' && range !== 'custom'

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          {/* ── Header ── */}
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Bookings</h1>
              <p className="st-subtitle">
                {getRangeLabel(range, customDate, bookings.length)}
              </p>
            </div>
            {range === 'custom' && (
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="st-date-input"
              />
            )}
          </div>

          {/* ── Date Range Pills ── */}
          <div className="st-filters" style={{ marginBottom: 12 }}>
            {DATE_RANGES.map((r) => (
              <button
                key={r.value}
                className={`st-filter${range === r.value ? ' is-active' : ''}`}
                onClick={() => setRange(r.value)}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* ── Status Filter Pills ── */}
          <div className="st-filters">
            {STATUS_FILTERS.map((f) => {
              const count = f.value === 'all'
                ? bookings.length
                : bookings.filter((b) => b.status === f.value).length

              return (
                <button
                  key={f.value}
                  className={`st-filter${statusFilter === f.value ? ' is-active' : ''}`}
                  onClick={() => setStatusFilter(f.value)}
                >
                  {f.label}
                  <span className="st-filter-count">{count}</span>
                </button>
              )
            })}
          </div>

          {/* ── Bookings Grid ── */}
          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2,3].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 60}ms` }}
                />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><CalendarIcon /></div>
              <h3>No bookings to show</h3>
              <p>Try a different date range or status filter.</p>
            </div>
          ) : (
            <div className="st-booking-grid">
              {filtered.map((b, i) => (
                <div
                  key={b._id}
                  style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                >
                  <BookingCard
                    booking={b}
                    onCheckIn={() => setCheckInTarget(b)}
                    showDate={showDate}
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ── Check-in Modal ── */}
      {checkInTarget && (
        <CheckInModal
          mode="manual"
          memberId={checkInTarget.memberId?._id ?? checkInTarget.memberId}
          searchQuery={
            checkInTarget.memberId?.email
              ?? checkInTarget.memberId?.phone
              ?? checkInTarget.memberId?.name
          }
          bookingId={checkInTarget._id}
          suggestedFacilityId={
            checkInTarget.facilityId?._id ?? checkInTarget.facilityId
          }
          onClose={() => setCheckInTarget(null)}
          onSuccess={load}
        />
      )}
    </DashboardShell>
  )
}

export default TodaysBookings