import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getBookingApi, cancelBookingApi } from '../services/booking.api'
import '../../../components/layout/layout.styles.css'

const BookingDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [cancelReason, setCancelReason] = useState('')

  useEffect(() => {
    fetchBooking()
  }, [id])

  const fetchBooking = async () => {
    setLoading(true)
    try {
      const response = await getBookingApi(id)
      setBooking(response.data.data)
    } catch (error) {
      console.error('Failed to fetch booking:', error)
      alert('Failed to load booking details')
      navigate('/member/bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      alert('Please provide a cancellation reason')
      return
    }

    setCancelling(true)
    try {
      await cancelBookingApi(id, cancelReason)
      alert('Booking cancelled successfully')
      setShowCancelModal(false)
      fetchBooking()
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to cancel booking')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <DashboardShell>
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" />
        </div>
      </DashboardShell>
    )
  }

  if (!booking) {
    return (
      <DashboardShell>
        <div className="empty-state">
          <p className="text-muted">Booking not found</p>
          <Link to="/member/bookings" className="btn btn-primary mt-4">
            Back to Bookings
          </Link>
        </div>
      </DashboardShell>
    )
  }

  const canCancel = ['confirmed', 'pending', 'pending_cash'].includes(
    booking.status
  )

  return (
    <DashboardShell>
      <div className="page-header">
        <div>
          <Link to="/member/bookings" className="text-muted mb-2" style={{ display: 'block' }}>
            ← Back to Bookings
          </Link>
          <h1 className="page-title">Booking Details</h1>
        </div>
        {canCancel && (
          <button
            onClick={() => setShowCancelModal(true)}
            className="btn btn-danger"
          >
            Cancel Booking
          </button>
        )}
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <h2>Booking Information</h2>
          </div>
          <div className="card-body">
            <div className="detail-row">
              <span className="detail-label">Booking ID</span>
              <span className="detail-value">{booking._id}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Facility</span>
              <span className="detail-value">
                {booking.facilityId?.name || 'N/A'}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Type</span>
              <span className="detail-value">
                <span className="badge badge-info">{booking.bookingType}</span>
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Date</span>
              <span className="detail-value">{booking.date}</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Time</span>
              <span className="detail-value">
                {booking.startTime} - {booking.endTime}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Status</span>
              <span className="detail-value">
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
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Payment Information</h2>
          </div>
          <div className="card-body">
            <div className="detail-row">
              <span className="detail-label">Amount Paid</span>
              <span className="detail-value">Rs {booking.amountPaid}</span>
            </div>
            {booking.advancePaid > 0 && (
              <div className="detail-row">
                <span className="detail-label">Advance Paid</span>
                <span className="detail-value">Rs {booking.advancePaid}</span>
              </div>
            )}
            {booking.remainingAmount > 0 && (
              <div className="detail-row">
                <span className="detail-label">Remaining Amount</span>
                <span className="detail-value text-danger">
                  Rs {booking.remainingAmount}
                </span>
              </div>
            )}
            <div className="detail-row">
              <span className="detail-label">Payment Method</span>
              <span className="detail-value">
                {booking.paymentMethod?.toUpperCase() || 'N/A'}
              </span>
            </div>
            {booking.paymentId && (
              <div className="detail-row">
                <span className="detail-label">Payment ID</span>
                <span className="detail-value">{booking.paymentId._id}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {booking.ticketCategory && (
        <div className="card mt-6">
          <div className="card-header">
            <h2>Swimming Details</h2>
          </div>
          <div className="card-body">
            <div className="detail-row">
              <span className="detail-label">Category</span>
              <span className="detail-value">{booking.ticketCategory}</span>
            </div>
            {booking.studentIdNumber && (
              <div className="detail-row">
                <span className="detail-label">Student ID</span>
                <span className="detail-value">{booking.studentIdNumber}</span>
              </div>
            )}
            {booking.groupBooking && (
              <>
                <div className="detail-row">
                  <span className="detail-label">Number of People</span>
                  <span className="detail-value">
                    {booking.groupBooking.numberOfPeople}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Group Discount</span>
                  <span className="detail-value text-success">
                    {booking.groupBooking.discountPercent}% (Rs{' '}
                    {booking.groupBooking.discountAmount})
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {booking.trainingPackage && (
        <div className="card mt-6">
          <div className="card-header">
            <h2>Training Package</h2>
          </div>
          <div className="card-body">
            <div className="detail-row">
              <span className="detail-label">Duration</span>
              <span className="detail-value">
                {booking.trainingPackage.duration} days
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Sessions Per Week</span>
              <span className="detail-value">
                {booking.trainingPackage.sessionsPerWeek}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Expires On</span>
              <span className="detail-value">
                {booking.trainingPackage.expiryDate}
              </span>
            </div>
          </div>
        </div>
      )}

      {booking.status === 'cancelled' && (
        <div className="card mt-6">
          <div className="card-header">
            <h2>Cancellation Details</h2>
          </div>
          <div className="card-body">
            <div className="detail-row">
              <span className="detail-label">Cancelled At</span>
              <span className="detail-value">
                {new Date(booking.cancelledAt).toLocaleString()}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Reason</span>
              <span className="detail-value">
                {booking.cancellationReason || 'No reason provided'}
              </span>
            </div>
          </div>
        </div>
      )}

      {showCancelModal && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Cancel Booking</h2>
              <button
                onClick={() => setShowCancelModal(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="text-muted mb-4">
                Are you sure you want to cancel this booking? This action cannot be undone.
              </p>
              <div className="form-group">
                <label className="form-label">Cancellation Reason *</label>
                <textarea
                  className="form-control"
                  rows={4}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Please provide a reason for cancellation"
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowCancelModal(false)}
                className="btn btn-secondary"
                disabled={cancelling}
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancel}
                className="btn btn-danger"
                disabled={cancelling}
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default BookingDetails