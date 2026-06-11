import { useState }    from 'react'
import { useNavigate } from 'react-router-dom'
import toast           from 'react-hot-toast'
import { createBookingApi } from '../services/booking.api'
import { showApiError }     from '../../../utils/showApiError'
import PaymentMethodSelector from '../../payment/components/PaymentMethodSelector'
import { CalendarIcon, ClockIcon, SwimmingIcon } from './BookingIcons'
import '../booking.forms.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const TICKET_LABELS  = { child: 'Child', student: 'Student', adult: 'Adult' }
const DEFAULT_PRICES = { child: 150, student: 200, adult: 250 }

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

// ─── Summary Row ─────────────────────────────────────────────────────────────

const SummaryRow = ({ label, value }) => (
  <div className="bk-summary-row">
    <span className="bk-summary-label">{label}</span>
    <span className="bk-summary-value">{value}</span>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const SwimmingBookingForm = ({ facility }) => {
  const navigate = useNavigate()

  const [bookingType,    setBookingType]    = useState('ticket')
  const [date,           setDate]           = useState(new Date().toISOString().split('T')[0])
  const [category,       setCategory]       = useState('adult')
  const [numPeople,      setNumPeople]      = useState(1)
  const [studentId,      setStudentId]      = useState('')
  const [paymentMethod,  setPaymentMethod]  = useState('cash')
  const [loading,        setLoading]        = useState(false)

  const getPrice = (cat) => {
    const t = facility.ticketPricing?.find((x) => x.category === cat)
    return t?.price ?? DEFAULT_PRICES[cat]
  }

  const getDiscount = () => {
    if (numPeople >= 50) return 0.15
    if (numPeople >= 10) return 0.10
    return 0
  }

  const calcTotal = () => {
    if (bookingType === 'training') return 3500
    const base     = getPrice(category) * numPeople
    const discount = getDiscount()
    return Math.round(base * (1 - discount))
  }

  const total       = calcTotal()
  const discountPct = getDiscount()

const handleSubmit = async (e) => {
  e.preventDefault()
  setLoading(true)

  try {
    const payload = {
      facilityId  : facility._id,
      bookingType : bookingType === 'training' ? 'swimming_training' : 'swimming_ticket',
      date,
      paymentMethod,
      // NO startTime here
    }

    if (bookingType === 'ticket') {
      payload.ticketCategory = category
      payload.numberOfPeople = numPeople
      if (category === 'student') payload.studentIdNumber = studentId
    }

    const res         = await createBookingApi(payload)
    const booking     = res.data?.data?.booking
    const finalAmount = res.data?.data?.amount ?? total

    if (paymentMethod === 'cash') {
      toast.success(
        bookingType === 'training'
          ? 'Training booked! Call the center to confirm.'
          : 'Ticket booked! Call the center to confirm.'
      )
      return navigate('/member/bookings')
    }

    if (paymentMethod === 'esewa') {
      return navigate('/member/payment/esewa', {
        state: { bookingId: booking._id, referenceType: 'booking', amount: finalAmount },
      })
    }

    if (paymentMethod === 'khalti') {
      return navigate('/member/payment/khalti', {
        state: { bookingId: booking._id, referenceType: 'booking', amount: finalAmount },
      })
    }

    if (paymentMethod === 'bank_transfer') {
      return navigate('/member/payment/bank-transfer', {
        state: { bookingId: booking._id, referenceType: 'booking', amount: finalAmount },
      })
    }

  } catch (err) {
    showApiError(err, 'Booking failed')
  } finally {
    setLoading(false)
  }
}

  return (
    <form onSubmit={handleSubmit} className="bk-card">

      {/* ── Header ── */}
      <div className="bk-card-head">
        <div>
          <div className="bk-card-title-row">
            <span className="bk-accent" />
            <h2 className="bk-card-title">Book Swimming</h2>
          </div>
          <p className="bk-card-subtitle">
            Day pass tickets or training packages
          </p>
        </div>
        <span className="bk-price-pill">
          <SwimmingIcon />
          {bookingType === 'training'
            ? 'Rs 3,500 / mo'
            : `from Rs ${Math.min(...['child', 'student', 'adult'].map(getPrice))}`
          }
        </span>
      </div>

      <div className="bk-divider" />

      {/* ── Segment ── */}
      <div className="bk-segment" style={{ margin: '20px 24px 0' }}>
        <button
          type="button"
          className={`bk-seg-btn${bookingType === 'ticket' ? ' is-active' : ''}`}
          onClick={() => setBookingType('ticket')}
        >
          Day Pass Ticket
        </button>
        <button
          type="button"
          className={`bk-seg-btn${bookingType === 'training' ? ' is-active' : ''}`}
          onClick={() => setBookingType('training')}
        >
          Training Package
        </button>
      </div>

    {/* ── Date only (no time) ── */}
<div className="bk-field" style={{ padding: '16px 24px 0', marginBottom: 0 }}>
  <label className="bk-label">Date</label>
  <div className="bk-input-wrap">
    <span className="bk-input-icon"><CalendarIcon /></span>
    <input
      type="date"
      className="bk-input"
      value={date}
      min={new Date().toISOString().split('T')[0]}
      onChange={(e) => setDate(e.target.value)}
      required
    />
  </div>
</div>
    

      {/* ── Ticket Fields ── */}
      {bookingType === 'ticket' && (
        <>
          <div className="bk-divider" style={{ margin: '16px 24px' }} />

          {/* Category */}
          <div className="bk-field" style={{ padding: '0 24px' }}>
            <label className="bk-label bk-label-lg">Ticket category</label>
            <div className="bk-tile-grid">
              {['child', 'student', 'adult'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`bk-tile${category === cat ? ' is-selected' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  <div className="bk-tile-title">{TICKET_LABELS[cat]}</div>
                  <div className="bk-tile-price">Rs {getPrice(cat)}</div>
                  {category === cat && <span className="bk-tile-check">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {/* Student ID */}
          {category === 'student' && (
            <div className="bk-field" style={{ padding: '0 24px' }}>
              <label className="bk-label">Student ID number</label>
              <input
                type="text"
                className="bk-input"
                style={{ paddingLeft: 12 }}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Will be verified at counter"
                required
              />
            </div>
          )}

          {/* Number of people */}
          <div className="bk-field" style={{ padding: '0 24px' }}>
            <label className="bk-label bk-label-lg">Number of people</label>
            <div className="bk-counter">
              <button
                type="button"
                className="bk-counter-btn"
                onClick={() => setNumPeople((p) => Math.max(1, p - 1))}
              >
                −
              </button>
              <span className="bk-counter-value">{numPeople}</span>
              <button
                type="button"
                className="bk-counter-btn"
                onClick={() => setNumPeople((p) => p + 1)}
              >
                +
              </button>
              <span className="bk-counter-hint">
                10+ = 10% off · 50+ = 15% off
              </span>
            </div>

            {discountPct > 0 && (
              <div className="bk-discount-tag">
                {Math.round(discountPct * 100)}% group discount applied!
              </div>
            )}
          </div>
        </>
      )}

      {/* ── Training info banner ── */}
      {bookingType === 'training' && (
        <div className="bk-field" style={{ padding: '16px 24px 0' }}>
          <div className="bk-info-card">
            <strong>🏊 Monthly Training Package</strong>
            <p>
              Includes structured coaching sessions. The center will contact
              you to set your weekly schedule after payment confirmation.
            </p>
            <p style={{ marginTop: 6 }}>
              Pay <strong>Rs 3,500</strong> for the full month.
            </p>
          </div>
        </div>
      )}

      <div className="bk-divider" style={{ margin: '16px 24px' }} />

      {/* ── Payment ── */}
      <div className="bk-field" style={{ padding: '0 24px' }}>
        <label className="bk-label bk-label-lg">Payment method</label>
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
      </div>

      {/* ── Cash info ── */}
      {paymentMethod === 'cash' && (
        <div className="bk-field" style={{ padding: '0 24px' }}>
          <div className="bk-info-card">
            <strong>📞 Call the center to confirm your booking</strong>
            <p>
              Your slot is reserved. Please contact us within 2 hours or the
              booking will auto-cancel.
            </p>
            <p style={{ marginTop: 6 }}>
              Pay <strong>Rs {total.toLocaleString()}</strong> in cash when you arrive.
            </p>
          </div>
        </div>
      )}

      {/* ── Summary ── */}
      <div style={{ padding: '0 24px' }}>
        <div className="bk-summary" style={{ margin: 0 }}>
          <SummaryRow
            label="Activity"
            value={bookingType === 'training' ? 'Swimming Training' : 'Swimming Day Pass'}
          />
          <SummaryRow label="Date" value={fmtDate(date)} />
          
          {bookingType === 'ticket' && (
            <>
              <SummaryRow label="Category" value={TICKET_LABELS[category]} />
              <SummaryRow label="People"   value={numPeople}               />
              {discountPct > 0 && (
                <SummaryRow
                  label={`Group discount (${Math.round(discountPct * 100)}%)`}
                  value={`− Rs ${Math.round(getPrice(category) * numPeople * discountPct).toLocaleString()}`}
                />
              )}
            </>
          )}
          <div className="bk-summary-total">
            <span>Total</span>
            <span className="bk-summary-total-value">
              Rs {total.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* ── Confirm ── */}
      <button
        type="submit"
        className="bk-confirm-btn"
        style={{ margin: '16px 24px 24px' }}
        disabled={loading}
      >
        <SwimmingIcon />
        {loading ? 'Booking…' : `Confirm · Rs ${total.toLocaleString()}`}
      </button>

    </form>
  )
}

export default SwimmingBookingForm