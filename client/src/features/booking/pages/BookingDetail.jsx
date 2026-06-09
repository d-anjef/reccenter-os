import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link }      from 'react-router-dom'
import toast                                 from 'react-hot-toast'
import DashboardShell                        from '../../../components/layout/DashboardShell'
import { getBookingApi, cancelBookingApi }   from '../services/booking.api'
import { showApiError }                      from '../../../utils/showApiError'
import {
  getFacilityIcon, ArrowLeftIcon,
  CloseIcon, RepeatIcon,
} from '../components/BookingIcons'
import '../booking.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_META = {
  confirmed                : { label: 'Confirmed',       cls: 'bk-st-confirmed' },
  pending                  : { label: 'Pending',         cls: 'bk-st-pending'   },
  pending_cash             : { label: 'Pay at Counter',  cls: 'bk-st-cash'      },
  pending_bank_verification: { label: 'Bank Pending',    cls: 'bk-st-bank'      },
  completed                : { label: 'Completed',       cls: 'bk-st-completed' },
  cancelled                : { label: 'Cancelled',       cls: 'bk-st-cancelled' },
  refunded                 : { label: 'Refunded',        cls: 'bk-st-refunded'  },
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  }) : '—'

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-GB') : '—'

// ─── Detail Row ───────────────────────────────────────────────────────────────

const Row = ({ label, value }) => (
  <div className="bd-row">
    <span className="bd-row-label">{label}</span>
    <span className="bd-row-value">{value}</span>
  </div>
)

// ─── Card Component ───────────────────────────────────────────────────────────

const InfoCard = ({ title, accent = '', children }) => (
  <div className="bd-card bd-card-full">
    <header className="bd-card-head">
      <span className={`bd-accent ${accent}`} />
      <h2>{title}</h2>
    </header>
    <div className="bd-card-body">{children}</div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const BookingDetails = () => {
  const { id }   = useParams()
  const navigate = useNavigate()

  const [booking, setBooking]     = useState(null)
  const [loading, setLoading]     = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [reason, setReason]       = useState('')

  const fetchBooking = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getBookingApi(id)
      setBooking(res.data?.data)
    } catch {
      toast.error('Failed to load booking')
      navigate('/member/bookings')
    } finally {
      setLoading(false)
    }
  }, [id, navigate])

  useEffect(() => { fetchBooking() }, [fetchBooking])

  // ESC closes modal
  useEffect(() => {
    if (!showModal) return
    const onKey = (e) => { if (e.key === 'Escape') setShowModal(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showModal])

  const handleCancel = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a cancellation reason')
      return
    }
    setCancelling(true)
    try {
      await cancelBookingApi(id, reason)
      toast.success('Booking cancelled')
      setShowModal(false)
      fetchBooking()
    } catch (err) {
      showApiError(err, 'Failed to cancel booking')
    } finally {
      setCancelling(false)
    }
  }

  // ── Loading ──
  if (loading) {
    return (
      <DashboardShell>
        <div className="bk-loading">
          <div className="bk-spinner" />
          <p className="bk-loading-text">Loading booking details…</p>
        </div>
      </DashboardShell>
    )
  }

  // ── Not found ──
  if (!booking) {
    return (
      <DashboardShell>
        <div className="bk-empty" style={{ padding: '80px 40px' }}>
          <div className="bk-empty-icon"><CalendarIcon /></div>
          <div className="bk-empty-title">Booking not found</div>
          <Link
            to="/member/bookings"
            className="bk-btn bk-btn-primary"
            style={{ marginTop: 12 }}
          >
            Back to Bookings
          </Link>
        </div>
      </DashboardShell>
    )
  }

  const meta        = STATUS_META[booking.status] ?? { label: booking.status, cls: '' }
  const Icon        = getFacilityIcon(booking.facilityId?.type)
  const canCancel   = ['confirmed','pending','pending_cash','pending_bank_verification']
    .includes(booking.status)
  const isMembership = booking.bookingType?.endsWith('_membership')
  const isRecurring  = booking.bookingType === 'futsal_recurring' || !!booking.recurringConfig

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="bd-page">

          {/* ── Back ── */}
          <Link to="/member/bookings" className="bd-back">
            <ArrowLeftIcon />
            Back to Bookings
          </Link>

          {/* ── Hero ── */}
          <div className="bd-hero">
            <div className="bd-hero-left">
              <div className="bd-hero-icon">
                <Icon />
              </div>
              <div>
                <h1 className="bd-hero-title">
                  {booking.facilityId?.name ?? 'Booking'}
                </h1>
                <div className="bd-hero-meta">
                  <span className="bd-type-pill">
                    {booking.bookingType?.replaceAll('_', ' ')}
                  </span>
                  {isRecurring && (
                    <span className="bk-recurring-badge">
                      <RepeatIcon />
                      Recurring
                    </span>
                  )}
                  <span className={`bk-status ${meta.cls}`}>
                    {meta.label}
                  </span>
                </div>
              </div>
            </div>

            {canCancel && (
              <button
                className="bk-btn bk-btn-danger"
                onClick={() => setShowModal(true)}
              >
                Cancel Booking
              </button>
            )}
          </div>

          {/* ── Two-column Info Grid ── */}
          <div className="bd-grid" style={{ marginBottom: 16 }}>

            {/* Booking Info */}
            <div className="bd-card">
              <header className="bd-card-head">
                <span className="bd-accent" />
                <h2>Booking Information</h2>
              </header>
              <div className="bd-card-body">
                <Row
                  label="Booking ID"
                  value={
                    <code className="bd-code">
                      {String(booking._id).slice(-12).toUpperCase()}
                    </code>
                  }
                />
                <Row label="Facility" value={booking.facilityId?.name ?? 'N/A'} />
                {!isMembership && (
                  <>
                    <Row label="Date"  value={fmtDate(booking.date)} />
                    <Row
                      label="Time"
                      value={booking.startTime
                        ? `${booking.startTime}${booking.endTime ? ` – ${booking.endTime}` : ''}`
                        : '—'
                      }
                    />
                  </>
                )}
                {isMembership && (
                  <>
                    <Row label="Start Date" value={fmtDate(booking.date)} />
                    <Row label="Duration"   value={`${booking.membershipDuration ?? 30} days`} />
                  </>
                )}
                {booking.players > 0 && (
                  <Row label="Players" value={booking.players} />
                )}
                {booking.isFreeReward && (
                  <Row
                    label="Reward"
                    value={<span className="bd-text-success">Free Game Redeemed</span>}
                  />
                )}
              </div>
            </div>

            {/* Payment Info */}
            <div className="bd-card">
              <header className="bd-card-head">
                <span className="bd-accent bd-accent-blue" />
                <h2>Payment Information</h2>
              </header>
              <div className="bd-card-body">
                <Row
                  label="Total"
                  value={
                    <strong>
                      Rs {(booking.totalAmount ?? booking.amountPaid ?? 0).toLocaleString()}
                    </strong>
                  }
                />
                {booking.amountPaid > 0 && (
                  <Row label="Paid"      value={`Rs ${booking.amountPaid.toLocaleString()}`} />
                )}
                {booking.advancePaid > 0 && (
                  <Row label="Advance"   value={`Rs ${booking.advancePaid.toLocaleString()}`} />
                )}
                {booking.remainingAmount > 0 && (
                  <Row
                    label="Remaining"
                    value={
                      <span className="bd-text-danger">
                        Rs {booking.remainingAmount.toLocaleString()}
                      </span>
                    }
                  />
                )}
                <Row
                  label="Method"
                  value={
                    booking.paymentMethod
                      ?.replaceAll('_', ' ')
                      .replace(/\b\w/g, (c) => c.toUpperCase())
                    ?? 'N/A'
                  }
                />
                {booking.paymentId?._id && (
                  <Row
                    label="Payment ID"
                    value={
                      <code className="bd-code">
                        {String(booking.paymentId._id).slice(-12).toUpperCase()}
                      </code>
                    }
                  />
                )}
              </div>
            </div>
          </div>

          {/* ── Swimming Details ── */}
          {booking.ticketCategory && (
            <InfoCard title="Swimming Details" accent="bd-accent-blue">
              <Row label="Category" value={
                <span className="bd-cap">{booking.ticketCategory}</span>
              } />
              {booking.studentIdNumber && (
                <Row label="Student ID" value={booking.studentIdNumber} />
              )}
              {booking.groupBooking && (
                <>
                  <Row label="People" value={booking.groupBooking.numberOfPeople} />
                  <Row
                    label="Group Discount"
                    value={
                      <span className="bd-text-success">
                        {booking.groupBooking.discountPercent}%
                        {' '}(Rs {booking.groupBooking.discountAmount?.toLocaleString()})
                      </span>
                    }
                  />
                </>
              )}
            </InfoCard>
          )}

          {/* ── Training Package ── */}
          {booking.trainingPackage && (
            <InfoCard title="Training Package" accent="bd-accent-green">
              <Row label="Duration"       value={`${booking.trainingPackage.duration} days`} />
              <Row label="Sessions/Week"  value={booking.trainingPackage.sessionsPerWeek} />
              <Row label="Expires"        value={fmtDate(booking.trainingPackage.expiryDate)} />
            </InfoCard>
          )}

          {/* ── Recurring Schedule ── */}
          {booking.recurringConfig && (
            <InfoCard title="Recurring Schedule" accent="bd-accent-purple">
              <Row
                label="Days"
                value={(booking.recurringConfig.daysOfWeek ?? []).join(', ')}
              />
              <Row label="From"           value={fmtDate(booking.recurringConfig.startDate)} />
              <Row label="Until"          value={fmtDate(booking.recurringConfig.endDate)} />
              <Row label="Total Sessions" value={booking.recurringConfig.totalSlots} />
              <Row
                label="Generated"
                value={`${booking.recurringConfig.slotsGenerated} / ${booking.recurringConfig.totalSlots}`}
              />
              <Row
                label="Discount"
                value={`${booking.recurringConfig.discountPercent}%`}
              />
            </InfoCard>
          )}

          {/* ── Cancellation ── */}
          {booking.status === 'cancelled' && (
            <InfoCard title="Cancellation Details" accent="bd-accent-red">
              <Row label="Cancelled At" value={fmtDateTime(booking.cancelledAt)} />
              <Row label="Reason"       value={booking.cancellationReason ?? 'No reason provided'} />
            </InfoCard>
          )}

        </div>
      </div>

      {/* ── Cancel Modal ── */}
      {showModal && (
        <div
          className="bk-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bk-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bk-modal-head">
              <h2>Cancel Booking?</h2>
              <button
                className="bk-modal-close"
                onClick={() => setShowModal(false)}
                type="button"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="bk-modal-body">
              <p className="bk-modal-desc">
                This action cannot be undone. A refund may apply
                based on our cancellation policy.
              </p>
              <label className="bk-modal-label">
                Reason for cancellation *
              </label>
              <textarea
                className="bk-modal-textarea"
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value.slice(0, 300))}
                placeholder="Tell us why you're cancelling…"
                autoFocus
              />
              <div className="bk-modal-char">{reason.length} / 300</div>
            </div>

            <div className="bk-modal-foot">
              <button
                className="bk-btn bk-btn-ghost"
                onClick={() => setShowModal(false)}
                disabled={cancelling}
              >
                Keep Booking
              </button>
              <button
                className="bk-btn bk-btn-danger"
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? 'Cancelling…' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default BookingDetails