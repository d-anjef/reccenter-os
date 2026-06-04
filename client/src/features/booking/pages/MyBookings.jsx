import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getBookingsApi } from '../services/booking.api'
import './MyBookings.css'

const FACILITY_ICONS = {
  futsal: '⚽',
  swimming: '🏊',
  gym: '💪',
  cardio: '🏃',
  zumba: '💃',
}

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Pending' },
  { value: 'pending_cash', label: 'Pay at Counter' },
  { value: 'pending_bank_verification', label: 'Bank Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const TYPE_LABELS = {
  futsal_slot: 'Futsal',
  futsal_recurring: 'Futsal (Recurring)',
  cardio_slot: 'Cardio',
  swimming_ticket: 'Swimming',
  swimming_training: 'Swimming Training',
  gym_daypass: 'Gym Day Pass',
  cardio_daypass: 'Cardio Day Pass',
  zumba_enrollment: 'Zumba Class',
  gym_membership: 'Gym Membership',
  cardio_membership: 'Cardio Membership',
  zumba_membership: 'Zumba Membership',
}

const STATUS_META = {
  confirmed:                 { label: '✓ Confirmed',         cls: 'status-confirmed' },
  pending:                   { label: '⏳ Pending',           cls: 'status-pending' },
  pending_cash:              { label: '💵 Pay at Counter',    cls: 'status-pending_cash' },
  pending_bank_verification: { label: '🏦 Bank Pending',      cls: 'status-pending_bank' },
  completed:                 { label: '✓ Completed',         cls: 'status-completed' },
  cancelled:                 { label: '✕ Cancelled',         cls: 'status-cancelled' },
  refunded:                  { label: '↩ Refunded',          cls: 'status-refunded' },
}

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchBookings()
  }, [filter])

  const fetchBookings = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter !== 'all') params.status = filter
      const response = await getBookingsApi(params)
      setBookings(response.data.data.bookings || [])
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  // Helper: derive display time
  const formatTime = (b) => {
    if (b.bookingType?.endsWith('_membership')) return 'Full access'
    if (b.bookingType?.endsWith('_daypass')) return 'All day'
    return `${b.startTime}${b.endTime ? ` - ${b.endTime}` : ''}`
  }

  return (
    <DashboardShell>
      <div className="my-bookings">
        {/* Header */}
        <div className="mb-header">
          <div>
            <h1 className="mb-title">My Bookings</h1>
            <p className="mb-subtitle">View and manage all your bookings</p>
          </div>
          <Link to="/member/book" className="mb-new-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Booking
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="mb-filters">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`mb-filter ${filter === f.value ? 'is-active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Body */}
        {loading ? (
          <div className="mb-skeleton">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="mb-skel-row" />
            ))}
          </div>
        ) : bookings.length > 0 ? (
          <div className="mb-table-wrap">
            <table className="mb-table">
              <thead>
                <tr>
                  <th>Facility</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const meta = STATUS_META[b.status] || { label: b.status, cls: '' }
                  return (
                    <tr key={b._id}>
                      <td>
                        <div className="mb-facility">
                          <div className="mb-facility-icon">
                            {FACILITY_ICONS[b.facilityId?.type] || '🏟️'}
                          </div>
                          <span className="mb-facility-name">
                            {b.facilityId?.name || 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="mb-type-pill">
                          {TYPE_LABELS[b.bookingType] || b.bookingType}
                        </span>
                      </td>
                      <td className="mb-date">{b.date}</td>
                      <td>
                        <span className="mb-time">{formatTime(b)}</span>
                      </td>
                      <td className="mb-amount">Rs {(b.totalAmount || b.amountPaid) ?? 0}</td>
                      <td>
                        <span className={`mb-status ${meta.cls}`}>{meta.label}</span>
                      </td>
                      <td>
                        <Link to={`/member/bookings/${b._id}`} className="mb-view">
                          View →
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mb-empty">
            <div className="mb-empty-icon">📅</div>
            <h3>No {filter !== 'all' ? filter.replace(/_/g, ' ') : ''} bookings yet</h3>
            <p>Start by booking your next facility session</p>
            <Link to="/member/book" className="mb-new-btn">
              Make a booking
            </Link>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default MyBookings