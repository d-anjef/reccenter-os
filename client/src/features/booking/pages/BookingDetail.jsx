import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getBookingApi, cancelBookingApi } from '../services/booking.api'
import { showApiError } from '../../../utils/showApiError'
import './BookingDetails.css'

const FACILITY_ICONS = {
  futsal: '⚽',
  swimming: '🏊',
  gym: '💪',
  cardio: '🏃',
  zumba: '💃',
}

const STATUS_META = {
  confirmed:                 { label: '✓ Confirmed',         cls: 'st-confirmed' },
  pending:                   { label: '⏳ Pending',           cls: 'st-pending' },
  pending_cash:              { label: '💵 Pay at Counter',    cls: 'st-pending_cash' },
  pending_bank_verification: { label: '🏦 Bank Verification', cls: 'st-pending_bank' },
  completed:                 { label: '✓ Completed',         cls: 'st-confirmed' },
  cancelled:                 { label: '✕ Cancelled',         cls: 'st-cancelled' },
  refunded:                  { label: '↩ Refunded',          cls: 'st-refunded' },
}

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
      toast.error('Failed to load booking details')
      navigate('/member/bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a cancellation reason')
      return
    }
    setCancelling(true)
    try {
      await cancelBookingApi(id, cancelReason)
      toast.success('Booking cancelled successfully')
      setShowCancelModal(false)
      fetchBooking()
    } catch (error) {
      showApiError(error, 'Failed to cancel booking')
    } finally {
      setCancelling(false)
    }
  }

  if (loading) {
    return (
      <DashboardShell>
        <div className="bd-loading">
          <div className="bd-spinner" />
          <p>Loading booking details…</p>
        </div>
      </DashboardShell>
    )
  }

  if (!booking) {
    return (
      <DashboardShell>
        <div className="bd-empty">
          <p>Booking not found</p>
          <Link to="/member/bookings" className="bd-btn bd-btn-primary">
            Back to Bookings
          </Link>
        </div>
      </DashboardShell>
    )
  }

  const canCancel = ['confirmed', 'pending', 'pending_cash', 'pending_bank_verification'].includes(booking.status)
  const meta = STATUS_META[booking.status] || { label: booking.status, cls: '' }
  const facilityType = booking.facilityId?.type
  const isMembership = booking.bookingType?.endsWith('_membership')

  return (
    <DashboardShell>
      <div className="booking-details">
        {/* Back link */}
        <Link to="/member/bookings" className="bd-back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to Bookings
        </Link>

        {/* Hero header */}
        <div className="bd-hero">
          <div className="bd-hero-main">
            <div className="bd-hero-icon">{FACILITY_ICONS[facilityType] || '🏟️'}</div>
            <div>
              <h1 className="bd-hero-title">{booking.facilityId?.name || 'Booking'}</h1>
              <div className="bd-hero-meta">
                <span className="bd-type-pill">{booking.bookingType?.replaceAll('_', ' ')}</span>
                <span className={`bd-status ${meta.cls}`}>{meta.label}</span>
              </div>
            </div>
          </div>
          {canCancel && (
            <button onClick={() => setShowCancelModal(true)} className="bd-btn bd-btn-danger">
              Cancel Booking
            </button>
          )}
        </div>

        {/* Two-column info */}
        <div className="bd-grid">
          {/* Booking Info */}
          <section className="bd-card">
            <header className="bd-card-head">
              <span className="bd-accent" />
              <h2>Booking Information</h2>
            </header>
            <div className="bd-card-body">
              <Row label="Booking ID" value={<code className="bd-code">{String(booking._id).slice(-12).toUpperCase()}</code>} />
              <Row label="Facility" value={booking.facilityId?.name || 'N/A'} />
              {!isMembership && (
                <>
                  <Row label="Date" value={booking.date} />
                  <Row label="Time" value={`${booking.startTime}${booking.endTime ? ` - ${booking.endTime}` : ''}`} />
                </>
              )}
              {isMembership && (
                <>
                  <Row label="Start Date" value={booking.date} />
                  <Row label="Duration" value={`${booking.membershipDuration || 30} days`} />
                </>
              )}
              {booking.players && <Row label="Players" value={booking.players} />}
              <Row label="Status" value={<span className={`bd-status ${meta.cls}`}>{meta.label}</span>} />
              {booking.isFreeReward && (
                <Row label="Reward" value={<span className="bd-text-success">🎁 Free Game Used</span>} />
              )}
            </div>
          </section>

          {/* Payment Info */}
          <section className="bd-card">
            <header className="bd-card-head">
              <span className="bd-accent bd-accent-blue" />
              <h2>Payment Information</h2>
            </header>
            <div className="bd-card-body">
              <Row label="Total Amount" value={<strong>Rs {booking.totalAmount ?? booking.amountPaid ?? 0}</strong>} />
              {booking.amountPaid > 0 && (
                <Row label="Amount Paid" value={`Rs ${booking.amountPaid}`} />
              )}
              {booking.advancePaid > 0 && (
                <Row label="Advance Paid" value={`Rs ${booking.advancePaid}`} />
              )}
              {booking.remainingAmount > 0 && (
                <Row
                  label="Remaining"
                  value={<span className="bd-text-danger">Rs {booking.remainingAmount}</span>}
                />
              )}
              <Row label="Method" value={booking.paymentMethod?.replaceAll('_', ' ').toUpperCase() || 'N/A'} />
              {booking.paymentId?._id && (
                <Row label="Payment ID" value={<code className="bd-code">{String(booking.paymentId._id).slice(-12).toUpperCase()}</code>} />
              )}
            </div>
          </section>
        </div>

        {/* Swimming details */}
        {booking.ticketCategory && (
          <section className="bd-card bd-mt">
            <header className="bd-card-head">
              <span className="bd-accent bd-accent-orange" />
              <h2>Swimming Details</h2>
            </header>
            <div className="bd-card-body">
              <Row label="Category" value={<span className="bd-cap">{booking.ticketCategory}</span>} />
              {booking.studentIdNumber && <Row label="Student ID" value={booking.studentIdNumber} />}
              {booking.groupBooking && (
                <>
                  <Row label="People" value={booking.groupBooking.numberOfPeople} />
                  <Row
                    label="Group Discount"
                    value={
                      <span className="bd-text-success">
                        {booking.groupBooking.discountPercent}% (Rs {booking.groupBooking.discountAmount})
                      </span>
                    }
                  />
                </>
              )}
            </div>
          </section>
        )}

        {/* Training package */}
        {booking.trainingPackage && (
          <section className="bd-card bd-mt">
            <header className="bd-card-head">
              <span className="bd-accent bd-accent-green" />
              <h2>Training Package</h2>
            </header>
            <div className="bd-card-body">
              <Row label="Duration" value={`${booking.trainingPackage.duration} days`} />
              <Row label="Sessions/Week" value={booking.trainingPackage.sessionsPerWeek} />
              <Row label="Expires" value={booking.trainingPackage.expiryDate} />
            </div>
          </section>
        )}

        {/* Recurring details */}
        {booking.recurringConfig && (
          <section className="bd-card bd-mt">
            <header className="bd-card-head">
              <span className="bd-accent bd-accent-blue" />
              <h2>Recurring Schedule</h2>
            </header>
            <div className="bd-card-body">
              <Row label="Days" value={(booking.recurringConfig.daysOfWeek || []).join(', ')} />
              <Row label="From" value={booking.recurringConfig.startDate} />
              <Row label="Until" value={booking.recurringConfig.endDate} />
              <Row label="Total Sessions" value={booking.recurringConfig.totalSlots} />
              <Row label="Generated" value={`${booking.recurringConfig.slotsGenerated} of ${booking.recurringConfig.totalSlots}`} />
              <Row label="Discount" value={`${booking.recurringConfig.discountPercent}%`} />
            </div>
          </section>
        )}

        {/* Cancellation details */}
        {booking.status === 'cancelled' && (
          <section className="bd-card bd-mt bd-card-danger">
            <header className="bd-card-head">
              <span className="bd-accent bd-accent-red" />
              <h2>Cancellation Details</h2>
            </header>
            <div className="bd-card-body">
              <Row
                label="Cancelled At"
                value={booking.cancelledAt ? new Date(booking.cancelledAt).toLocaleString() : 'N/A'}
              />
              <Row label="Reason" value={booking.cancellationReason || 'No reason provided'} />
            </div>
          </section>
        )}

        {/* Cancel Modal */}
        {showCancelModal && (
          <div className="bd-modal-overlay" onClick={() => setShowCancelModal(false)}>
            <div className="bd-modal" onClick={(e) => e.stopPropagation()}>
              <div className="bd-modal-head">
                <h2>Cancel Booking?</h2>
                <button className="bd-modal-close" onClick={() => setShowCancelModal(false)}>×</button>
              </div>
              <div className="bd-modal-body">
                <p className="bd-modal-text">
                  Are you sure you want to cancel this booking? This action cannot be undone.
                </p>
                <label className="bd-modal-label">Reason for cancellation *</label>
                <textarea
                  className="bd-modal-textarea"
                  rows={4}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Tell us why you're cancelling…"
                />
              </div>
              <div className="bd-modal-foot">
                <button
                  className="bd-btn bd-btn-ghost"
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancelling}
                >
                  Keep Booking
                </button>
                <button className="bd-btn bd-btn-danger" onClick={handleCancel} disabled={cancelling}>
                  {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

const Row = ({ label, value }) => (
  <div className="bd-row">
    <span className="bd-row-label">{label}</span>
    <span className="bd-row-value">{value}</span>
  </div>
)

export default BookingDetails