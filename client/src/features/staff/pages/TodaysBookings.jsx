import { useState, useEffect, useCallback } from 'react'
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

const FILTERS = [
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

// ─── Booking Card ─────────────────────────────────────────────────────────────

const BookingCard = ({ booking, onCheckIn }) => {
  const Icon       = getFacilityIcon(booking.facilityId?.type)
  const canCheckIn = booking.status === 'confirmed'
  const isCash     = booking.status === 'pending_cash'

  return (
    <div className={`st-booking-card status-${booking.status}`}>

      {/* Time block */}
      <div className="st-booking-time">
        <div className="st-booking-time-main">
          {booking.startTime || '—'}
        </div>
        {booking.endTime && (
          <div className="st-booking-time-sub">{booking.endTime}</div>
        )}
      </div>

      {/* Info block */}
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

      {/* Action block */}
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
  const today = new Date().toISOString().split('T')[0]

  const [date,           setDate]           = useState(today)
  const [bookings,       setBookings]       = useState([])
  const [filter,         setFilter]         = useState('all')
  const [loading,        setLoading]        = useState(true)
  const [checkInTarget,  setCheckInTarget]  = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getTodayBookingsApi(date)
      setBookings(res.data?.data?.bookings ?? [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => { load() }, [load])

  const filtered = filter === 'all'
    ? bookings
    : bookings.filter((b) => b.status === filter)

  const isToday = date === today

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
                {isToday ? "Today's bookings" : `Bookings for ${date}`}
              </p>
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="st-date-input"
            />
          </div>

          {/* ── Filter Pills ── */}
          <div className="st-filters">
            {FILTERS.map((f) => {
              const count = f.value === 'all'
                ? bookings.length
                : bookings.filter((b) => b.status === f.value).length

              return (
                <button
                  key={f.value}
                  className={`st-filter${filter === f.value ? ' is-active' : ''}`}
                  onClick={() => setFilter(f.value)}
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
              <p>Try changing the date or filter to see different results.</p>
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