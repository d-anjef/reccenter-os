
import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../booking.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', gym: '🏋️', swimming: '🏊', cardio: '🏃', zumba: '💃',
}

const STATUS_BADGES = {
  confirmed   : 'badge-success',
  pending     : 'badge-warning',
  pending_cash: 'badge-warning',
  cancelled   : 'badge-danger',
  completed   : 'badge-info',
  refunded    : 'badge-muted',
}

const MyBookings = () => {
  const [bookings, setBookings]   = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter]       = useState('')

  const fetchBookings = async () => {
    try {
      const params = { limit: 50, sort: '-date' }
      if (filter) params.status = filter

      const response = await axiosInstance.get('/bookings', { params })
      setBookings(response.data?.data?.bookings ?? [])
    } catch {
      setBookings([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchBookings() }, [filter])

  const handleCancel = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return

    try {
      await axiosInstance.patch('/bookings/' + id + '/cancel', {
        reason: 'Cancelled by member',
      })
      toast.success('Booking cancelled')
      fetchBookings()
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Failed to cancel')
    }
  }

  const filters = [
    { value: '',           label: 'All'       },
    { value: 'confirmed',  label: 'Confirmed' },
    { value: 'pending',    label: 'Pending'   },
    { value: 'completed',  label: 'Completed' },
    { value: 'cancelled',  label: 'Cancelled' },
  ]

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">My Bookings</h1>
        <div className="flex flex-gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              className={'btn btn-sm ' + (filter === f.value ? 'btn-primary' : 'btn-ghost')}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : bookings.length > 0 ? (
        <div className="booking-list">
          {bookings.map((booking) => (
            <div key={booking._id} className="booking-list-item">
              <div className="booking-list-icon">
                {FACILITY_ICONS[booking.facilityId?.type] ?? '📅'}
              </div>
              <div className="booking-list-info">
                <div className="booking-list-name">
                  {booking.facilityId?.name ?? 'Unknown Facility'}
                </div>
                <div className="booking-list-meta">
                  {booking.date} • {booking.startTime} – {booking.endTime}
                  {booking.amountPaid > 0 && ' • Rs. ' + booking.amountPaid}
                </div>
              </div>
              <div className="booking-list-actions">
                <span className={'badge ' + (STATUS_BADGES[booking.status] ?? 'badge-muted')}>
                  {booking.status}
                </span>
                {(booking.status === 'confirmed' || booking.status === 'pending') && (
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleCancel(booking._id)}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">📅</div>
          <h3 style={{ color: 'var(--color-text)' }}>No bookings found</h3>
          <p className="text-muted text-sm">
            {filter ? 'No ' + filter + ' bookings.' : 'You haven\'t made any bookings yet.'}
          </p>
        </div>
      )}
    </DashboardShell>
  )
}

export default MyBookings