import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getBookingsApi } from '../services/booking.api'
import '../../../components/layout/layout.styles.css'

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
    } finally {
      setLoading(false)
    }
  }

  const getBookingTypeBadge = (type) => {
    const badges = {
      futsal_slot: 'Futsal',
      swimming_ticket: 'Swimming',
      swimming_training: 'Training',
      gym_daypass: 'Gym',
      cardio_daypass: 'Cardio',
      gym_membership: 'Membership',
      cardio_membership: 'Membership',
      zumba_membership: 'Membership',
    }
    return badges[type] || type
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Bookings</h1>
          <p className="text-muted">View and manage your bookings</p>
        </div>
        <Link to="/member/book" className="btn btn-primary">
          + New Booking
        </Link>
      </div>

      <div className="card mb-6">
        <div className="card-body">
          <div className="flex gap-4">
            <button
              className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`btn ${filter === 'confirmed' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('confirmed')}
            >
              Confirmed
            </button>
            <button
              className={`btn ${filter === 'pending' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('pending')}
            >
              Pending
            </button>
            <button
              className={`btn ${filter === 'pending_cash' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('pending_cash')}
            >
              Pending Cash
            </button>
            <button
              className={`btn ${filter === 'cancelled' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('cancelled')}
            >
              Cancelled
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" />
        </div>
      ) : bookings.length > 0 ? (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Facility</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>{booking.facilityId?.name || 'N/A'}</td>
                    <td>
                      <span className="badge badge-info">
                        {getBookingTypeBadge(booking.bookingType)}
                      </span>
                    </td>
                    <td>{booking.date}</td>
                    <td>
                      {booking.startTime} - {booking.endTime}
                    </td>
                    <td>Rs {booking.amountPaid}</td>
                    <td>
                      <span
                        className={`badge ${
                          booking.status === 'confirmed'
                            ? 'badge-success'
                            : booking.status === 'pending' ||
                              booking.status === 'pending_cash'
                            ? 'badge-warning'
                            : booking.status === 'cancelled'
                            ? 'badge-danger'
                            : 'badge-muted'
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/member/bookings/${booking._id}`}
                        className="btn btn-sm btn-secondary"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state" style={{ padding: '60px' }}>
            <div className="empty-state-icon">📅</div>
            <p className="text-muted">
              No {filter !== 'all' && filter} bookings found
            </p>
            <Link to="/member/book" className="btn btn-primary btn-sm mt-4">
              Make your first booking
            </Link>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default MyBookings