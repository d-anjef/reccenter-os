import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getTodayBookingsApi } from '../services/staff.api'
import CheckInModal from '../components/CheckInModal'
import '../styles/staff.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', swimming: '🏊', gym: '💪', cardio: '🏃', zumba: '💃',
}

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Pending' },
  { value: 'pending_cash', label: 'Pay at Counter' },
]

const TodaysBookings = () => {
  const today = new Date().toISOString().split('T')[0]
  const [date, setDate] = useState(today)
  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [checkInTarget, setCheckInTarget] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getTodayBookingsApi(date)
      setBookings(res.data?.data?.bookings || [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [date])

  const filtered =
    filter === 'all' ? bookings : bookings.filter((b) => b.status === filter)

  return (
    <DashboardShell>
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">Bookings</h1>
            <p className="st-subtitle">
              {date === today ? "Today's bookings" : `Bookings for ${date}`}
            </p>
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="st-date-input"
          />
        </div>

        <div className="st-filters">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`st-filter ${filter === f.value ? 'is-active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
              <span className="st-filter-count">
                {f.value === 'all'
                  ? bookings.length
                  : bookings.filter((b) => b.status === f.value).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="st-skeleton-list">
            {[1, 2, 3, 4].map((i) => <div key={i} className="st-skeleton-row" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="st-empty">
            <div className="st-empty-icon">📅</div>
            <h3>No bookings to show</h3>
            <p>Try changing the date or filter</p>
          </div>
        ) : (
          <div className="st-booking-grid">
            {filtered.map((b) => (
              <BookingCard
                key={b._id}
                booking={b}
                onCheckIn={() => setCheckInTarget(b)}
              />
            ))}
          </div>
        )}

        {checkInTarget && (
  <CheckInModal
    mode="manual"
    memberId={checkInTarget.memberId?._id || checkInTarget.memberId}
    searchQuery={
      checkInTarget.memberId?.email ||
      checkInTarget.memberId?.phone ||
      checkInTarget.memberId?.name
    }
    bookingId={checkInTarget._id}
    suggestedFacilityId={checkInTarget.facilityId?._id || checkInTarget.facilityId}
    onClose={() => setCheckInTarget(null)}
    onSuccess={load}
  />

        )}
      </div>
    </DashboardShell>
  )
}

const BookingCard = ({ booking, onCheckIn }) => {
  const canCheckIn = booking.status === 'confirmed'
  return (
    <div className={`st-booking-card status-${booking.status}`}>
      <div className="st-booking-time">
        <div className="st-booking-time-main">{booking.startTime}</div>
        <div className="st-booking-time-sub">{booking.endTime}</div>
      </div>
      <div className="st-booking-info">
        <div className="st-booking-row">
          <span className="st-booking-icon">
            {FACILITY_ICONS[booking.facilityId?.type] || '🏟️'}
          </span>
          <strong>{booking.facilityId?.name || 'Facility'}</strong>
        </div>
        <div className="st-booking-member">
          {booking.memberId?.name || 'Walk-in'}
          {booking.memberId?.phone && (
            <span className="st-booking-phone"> · {booking.memberId.phone}</span>
          )}
        </div>
        <span className={`st-status st-st-${booking.status}`}>
          {booking.status === 'confirmed' && '✓ Confirmed'}
          {booking.status === 'pending_cash' && '💵 Pay at Counter'}
          {booking.status === 'pending' && '⏳ Pending'}
          {!['confirmed', 'pending', 'pending_cash'].includes(booking.status) && booking.status}
        </span>
      </div>
      <div className="st-booking-actions">
        {canCheckIn && (
          <button className="st-btn st-btn-success" onClick={onCheckIn}>
            ✓ Check-in
          </button>
        )}
        {booking.status === 'pending_cash' && (
          <Link to="/staff/pending-cash" className="st-btn st-btn-warning">
            Collect Rs {booking.remainingAmount || booking.amountPaid}
          </Link>
        )}
      </div>
    </div>
  )
}

export default TodaysBookings