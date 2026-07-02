import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link }      from 'react-router-dom'
import toast                                 from 'react-hot-toast'
import DashboardShell                        from '../../../components/layout/DashboardShell'
import {
  getBookingApi,
  cancelBookingApi,
  getRecurringSessionsApi,
  cancelRecurringSessionApi,
  getRecurringCancelPreviewApi,
  cancelRecurringSeriesApi,
  getBookingTicketQrApi,
} from '../services/booking.api'
import { showApiError }                      from '../../../utils/showApiError'
import TeamConfirmationCard                  from '../components/TeamConfirmationCard'
import {
  getFacilityIcon, ArrowLeftIcon,
  CloseIcon, RepeatIcon, CalendarIcon,
} from '../components/BookingIcons'
import '../booking.styles.css'

const STATUS_META = {
  tentative                : { label: 'Tentative',       cls: 'bk-st-tentative' },
  confirmed                : { label: 'Confirmed',       cls: 'bk-st-confirmed' },
  pending                  : { label: 'Pending',         cls: 'bk-st-pending'   },
  pending_cash             : { label: 'Pay at Counter',  cls: 'bk-st-cash'      },
  pending_bank_verification: { label: 'Bank Pending',    cls: 'bk-st-bank'      },
  completed                : { label: 'Completed',       cls: 'bk-st-completed' },
  cancelled                : { label: 'Cancelled',       cls: 'bk-st-cancelled' },
  no_show                  : { label: 'No Show',         cls: 'bk-st-noshow'    },
  refunded                 : { label: 'Refunded',        cls: 'bk-st-refunded'  },
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  }) : '—'

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-GB') : '—'

const Row = ({ label, value }) => (
  <div className="bd-row">
    <span className="bd-row-label">{label}</span>
    <span className="bd-row-value">{value}</span>
  </div>
)

const InfoCard = ({ title, accent = '', children }) => (
  <div className="bd-card bd-card-full">
    <header className="bd-card-head">
      <span className={`bd-accent ${accent}`} />
      <h2>{title}</h2>
    </header>
    <div className="bd-card-body">{children}</div>
  </div>
)

const BookingDetails = () => {
  const { id }   = useParams()
  const navigate = useNavigate()

  const [booking, setBooking]       = useState(null)
  const [loading, setLoading]       = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [showModal, setShowModal]   = useState(false)
  const [reason, setReason]         = useState('')
  const [sessions, setSessions] = useState([])
const [sessionsLoading, setSessionsLoading] = useState(false)
const [cancellingSessionId, setCancellingSessionId] = useState(null)

const [qrData, setQrData] = useState(null)
const [qrLoading, setQrLoading] = useState(false)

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

  useEffect(() => {
  if (!booking?.isRecurring) return

  setSessionsLoading(true)
  getRecurringSessionsApi(booking._id)
    .then((res) => {
      setSessions(res.data?.data?.sessions ?? [])
    })
    .catch(() => setSessions([]))
    .finally(() => setSessionsLoading(false))
}, [booking?._id, booking?.isRecurring])

  useEffect(() => { fetchBooking() }, [fetchBooking])

  useEffect(() => {
    if (!showModal) return
    const onKey = (e) => { if (e.key === 'Escape') setShowModal(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showModal])


  useEffect(() => {
  if (!booking?._id) return
  const eligibleTypes = ['futsal_slot', 'cardio_slot', 'swimming_ticket', 'gym_daypass', 'cardio_daypass', 'zumba_enrollment']
  if (!eligibleTypes.includes(booking.bookingType)) return
  if (booking.status !== 'confirmed') return

  setQrLoading(true)
  getBookingTicketQrApi(booking._id)
    .then((res) => setQrData(res.data?.data))
    .catch(() => setQrData(null))
    .finally(() => setQrLoading(false))
}, [booking?._id, booking?.status, booking?.bookingType])


const handleCancelSeries = async () => {
  try {
    const previewRes = await getRecurringCancelPreviewApi(booking._id)
    const preview = previewRes.data?.data ?? {}

    const msg = `Cancel entire recurring series?\n\n` +
      `Played sessions: ${preview.playedSessions}\n` +
      `Sessions to cancel: ${preview.futureCount}\n` +
      `${preview.refundNote}\n\n` +
      `This cannot be undone.`

    if (!window.confirm(msg)) return

    await cancelRecurringSeriesApi(booking._id, 'Series cancelled by member')
    toast.success(`Series cancelled. ${preview.refundAmount > 0 ? `Refund of Rs ${preview.refundAmount} due.` : ''}`)
    fetchBooking()
  } catch (err) {
    toast.error(err.response?.data?.message ?? 'Cancel failed')
  }
}
  const handleCancel = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a cancellation reason')
      return
    }
    setCancelling(true)
    try {
      await cancelBookingApi(id, { reason })
      toast.success('Booking cancelled')
      setShowModal(false)
      fetchBooking()
    } catch (err) {
      showApiError(err, 'Failed to cancel booking')
    } finally {
      setCancelling(false)
    }
  }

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
  const MiniStat = ({ label, value, color }) => (
  <div style={{
    background: '#fafafa',
    border: '1px solid #e5e5e5',
    borderRadius: 8,
    padding: '8px 10px',
    textAlign: 'center',
  }}>
    <div style={{ fontSize: 18, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 10, fontWeight: 700, color: '#737373', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>{label}</div>
  </div>
)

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

  const meta         = STATUS_META[booking.status] ?? { label: booking.status, cls: '' }
  const Icon         = getFacilityIcon(booking.facilityId?.type)
  const canCancel    = ['tentative','confirmed','pending','pending_cash','pending_bank_verification']
    .includes(booking.status)
  const isMembership = booking.bookingType?.endsWith('_membership')
  const isRecurring  = booking.bookingType === 'futsal_recurring' || !!booking.recurringConfig

  const showTeamConfirmation =
    booking.bookingType === 'futsal_slot' &&
    ['tentative', 'confirmed', 'pending_cash', 'pending_bank_verification', 'pending'].includes(booking.status)

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="bd-page">

          <Link to="/member/bookings" className="bd-back">
            <ArrowLeftIcon />
            Back to Bookings
          </Link>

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

          <div className="bd-grid" style={{ marginBottom: 16 }}>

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
                {booking.sideLabel && (  
                  <Row label="Side" value={booking.sideLabel} />
                   )}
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

          {showTeamConfirmation && (
            <TeamConfirmationCard
              booking={booking}
              onUpdated={fetchBooking}
            />
          )}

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

          {booking.trainingPackage && (
            <InfoCard title="Training Package" accent="bd-accent-green">
              <Row label="Duration"       value={`${booking.trainingPackage.duration} days`} />
              <Row label="Sessions/Week"  value={booking.trainingPackage.sessionsPerWeek} />
              <Row label="Expires"        value={fmtDate(booking.trainingPackage.expiryDate)} />
            </InfoCard>
          )}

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

          {booking.status === 'cancelled' && (
            <InfoCard title="Cancellation Details" accent="bd-accent-red">
              <Row label="Cancelled At" value={fmtDateTime(booking.cancelledAt)} />
              <Row label="Reason"       value={booking.cancellationReason ?? 'No reason provided'} />
            </InfoCard>
          )}

          {booking.isRecurring && (
  <InfoCard title={`Sessions · ${sessions.length} total`} accent="bd-accent-purple">
    {sessionsLoading ? (
      <div style={{ padding: 16, textAlign: 'center', color: '#737373', fontSize: 13 }}>
        Loading sessions…
      </div>
    ) : sessions.length === 0 ? (
      <div style={{ padding: 16, textAlign: 'center', color: '#737373', fontSize: 13 }}>
        No sessions generated yet.
      </div>
    ) : (
      <>
        {/* Summary strip */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
          gap: 8,
          marginBottom: 12,
        }}>
          <MiniStat label="Total" value={sessions.length} color="#0a0a0a" />
          <MiniStat label="Completed" value={sessions.filter((s) => s.status === 'completed').length} color="#1d4ed8" />
          <MiniStat label="Upcoming" value={sessions.filter((s) => ['confirmed', 'pending_cash'].includes(s.status) && new Date(s.date) >= new Date().setHours(0,0,0,0)).length} color="#15803d" />
          <MiniStat label="Cancelled" value={sessions.filter((s) => s.status === 'cancelled').length} color="#991b1b" />
        </div>

        {/* Sessions list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 400, overflowY: 'auto' }}>
          {sessions.map((s, idx) => {
            const isPaid   = s.remainingAmount === 0 && s.amountPaid > 0
            const isPast   = new Date(`${s.date}T${s.startTime}:00`) < new Date()
            const canCancel = ['confirmed', 'pending_cash'].includes(s.status) && !isPast

            let bg, border, text
            if (s.status === 'cancelled') { bg='#fef2f2'; border='#fca5a5'; text='#991b1b' }
            else if (s.status === 'completed') { bg='#eff6ff'; border='#93c5fd'; text='#1d4ed8' }
            else if (s.status === 'no_show') { bg='#fffbeb'; border='#fbbf24'; text='#92400e' }
            else { bg='#f9fafb'; border='#e5e7eb'; text='#374151' }

            return (
              <div
                key={s._id}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px',
                  background: bg,
                  border: `1px solid ${border}`,
                  borderRadius: 8,
                }}
              >
                <div style={{
                  width: 32, height: 32, flexShrink: 0,
                  background: '#fff',
                  borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700, color: '#0a0a0a',
                  border: `1px solid ${border}`,
                }}>
                  {idx + 1}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0a0a0a' }}>
                    {new Date(s.date).toLocaleDateString('en-GB', {
                      weekday: 'short', day: 'numeric', month: 'short',
                    })}
                    <span style={{ fontWeight: 500, color: '#737373', marginLeft: 6, fontFamily: 'monospace' }}>
                      {s.startTime}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: text, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 2 }}>
                    {s.status === 'cancelled' && '✕ Cancelled'}
                    {s.status === 'completed' && '✓ Completed'}
                    {s.status === 'no_show' && '⚠ No Show'}
                    {['confirmed', 'pending_cash'].includes(s.status) && (
                      isPaid ? '✓ Paid' : `Rs ${s.remainingAmount} due at venue`
                    )}
                  </div>
                </div>

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => handleCancelSession(s._id)}
                    disabled={cancellingSessionId === s._id}
                    style={{
                      padding: '5px 10px',
                      background: 'transparent',
                      color: '#dc2626',
                      border: '1px solid #fca5a5',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: cancellingSessionId === s._id ? 'not-allowed' : 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {cancellingSessionId === s._id ? '…' : 'Cancel'}
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {/* Cancel entire series button */}
        {sessions.some((s) => ['confirmed', 'pending_cash'].includes(s.status)) && (
          <button
            type="button"
            onClick={handleCancelSeries}
            style={{
              marginTop: 16,
              width: '100%',
              padding: '11px 16px',
              background: '#fff',
              color: '#dc2626',
              border: '1.5px solid #fca5a5',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Cancel Entire Series
          </button>
        )}
      </>
    )}
  </InfoCard>
)}

{qrData?.available && (
  <div style={{
    background   : '#fff',
    border       : '1px solid #e5e5e5',
    borderRadius : 12,
    padding      : 24,
    marginTop    : 16,
    textAlign    : 'center',
  }}>
    <div style={{
      fontSize      : 12,
      fontWeight    : 700,
      color         : '#737373',
      textTransform : 'uppercase',
      letterSpacing : '0.06em',
      marginBottom  : 12,
    }}>
      Your Entry Ticket
    </div>
    <img
      src={qrData.imageDataUrl}
      alt="Entry QR"
      style={{
        width        : 240,
        height       : 240,
        margin       : '0 auto',
        display      : 'block',
        borderRadius : 8,
      }}
    />
    <div style={{ fontSize: 13, color: '#404040', marginTop: 12, fontWeight: 500 }}>
      Present this QR at the counter for check-in
    </div>
    <div style={{ fontSize: 11, color: '#737373', marginTop: 4 }}>
      Valid for {booking.date} only · single use
    </div>
  </div>
)}

{qrData?.used && (
  <div style={{
    background   : '#eff6ff',
    border       : '1px solid #93c5fd',
    borderRadius : 12,
    padding      : 20,
    marginTop    : 16,
    textAlign    : 'center',
    color        : '#1d4ed8',
  }}>
    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
      ✓ Checked In
    </div>
    <div style={{ fontSize: 13, opacity: 0.85 }}>
      Ticket used on {new Date(qrData.scannedAt).toLocaleString('en-GB')}
    </div>
  </div>
)}

        </div>
      </div>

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