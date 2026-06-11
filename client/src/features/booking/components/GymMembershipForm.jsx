import { useState }    from 'react'
import { useNavigate } from 'react-router-dom'
import toast           from 'react-hot-toast'
import { createBookingApi } from '../services/booking.api'
import { showApiError }     from '../../../utils/showApiError'
import PaymentMethodSelector from '../../payment/components/PaymentMethodSelector'
import { CalendarIcon, GymIcon, PricingIcon } from './BookingIcons'
import '../booking.forms.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const PRICING = { gym: 2000, cardio: 1000, zumba: 1000 }

const FACILITY_LABELS = { gym: 'Gym', cardio: 'Cardio', zumba: 'Zumba' }

const DURATION_OPTIONS = [
  { value: 30,  label: '1 Month',  months: 1,  discount: 0    },
  { value: 90,  label: '3 Months', months: 3,  discount: 0.10 },
  { value: 180, label: '6 Months', months: 6,  discount: 0.15 },
  { value: 365, label: '1 Year',   months: 12, discount: 0.20 },
]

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

const GymMembershipForm = ({ facility }) => {
  const navigate = useNavigate()

  const [bookingType,    setBookingType]    = useState('membership')
  const [facilityTypes,  setFacilityTypes]  = useState([facility.type])
  const [duration,       setDuration]       = useState(30)
  const [date,           setDate]           = useState(new Date().toISOString().split('T')[0])
  const [paymentMethod,  setPaymentMethod]  = useState('cash')
  const [loading,        setLoading]        = useState(false)

  // ── Pricing ──
  const durConfig   = DURATION_OPTIONS.find((d) => d.value === duration)
  const baseMonthly = facilityTypes.reduce((s, t) => s + (PRICING[t] || 0), 0)
  const months      = duration / 30
  const subtotal    = baseMonthly * months
  const discount    = Math.round(subtotal * (durConfig?.discount ?? 0))
  const membershipTotal = subtotal - discount
  const total       = bookingType === 'daypass'
    ? (facility.dayPassPrice || 500)
    : membershipTotal

  const toggleFacility = (type) =>
    setFacilityTypes((prev) =>
      prev.includes(type)
        ? prev.filter((t) => t !== type)
        : [...prev, type]
    )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (bookingType === 'membership' && !facilityTypes.length)
      return toast.error('Select at least one facility')

    setLoading(true)
    try {
      const payload = {
        facilityId   : facility._id,
        bookingType  : bookingType === 'daypass'
          ? `${facility.type}_daypass`
          : `${facility.type}_membership`,
        paymentMethod,
      }

      if (bookingType === 'membership') {
        payload.facilityTypes = facilityTypes
        payload.duration      = duration
      } else {
        payload.date = date
      }

      const res         = await createBookingApi(payload)
      const result      = res.data?.data
      const booking     = result?.booking
      // Memberships return a membership object; day passes return a booking
      const referenceType = bookingType === 'membership' ? 'membership' : 'booking'
      const referenceId   = bookingType === 'membership'
        ? result?.membership?._id
        : booking?._id
      const finalAmount = result?.amount ?? total

      // ── Cash: reserved, no advance ──
      if (paymentMethod === 'cash') {
        toast.success(
          bookingType === 'membership'
            ? 'Membership created! Pay at the center when you arrive.'
            : 'Day pass booked! Call the center to confirm.'
        )
        return navigate('/member/bookings')
      }

      // ── eSewa: manual QR + proof upload ──
      if (paymentMethod === 'esewa') {
        return navigate('/member/payment/esewa', {
          state: {
            bookingId    : referenceId,
            referenceType,
            amount       : finalAmount,
          },
        })
      }

      // ── Khalti: manual QR + proof upload ──
      if (paymentMethod === 'khalti') {
        return navigate('/member/payment/khalti', {
          state: {
            bookingId    : referenceId,
            referenceType,
            amount       : finalAmount,
          },
        })
      }

      // ── Bank transfer: manual proof upload ──
      if (paymentMethod === 'bank_transfer') {
        return navigate('/member/payment/bank-transfer', {
          state: {
            bookingId    : referenceId,
            referenceType,
            amount       : finalAmount,
          },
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
            <h2 className="bk-card-title">
              Book {FACILITY_LABELS[facility.type] || facility.name}
            </h2>
          </div>
          <p className="bk-card-subtitle">
            Monthly membership or one-time day pass
          </p>
        </div>
        <span className="bk-price-pill">
          <PricingIcon />
          Rs {PRICING[facility.type] || 1000} / mo
        </span>
      </div>

      <div className="bk-divider" />

      {/* ── Segment: Membership / Day Pass ── */}
      <div className="bk-segment" style={{ margin: '20px 24px 0' }}>
        <button
          type="button"
          className={`bk-seg-btn${bookingType === 'membership' ? ' is-active' : ''}`}
          onClick={() => setBookingType('membership')}
        >
          Monthly Membership
        </button>
        <button
          type="button"
          className={`bk-seg-btn${bookingType === 'daypass' ? ' is-active' : ''}`}
          onClick={() => setBookingType('daypass')}
        >
          Day Pass (Rs {facility.dayPassPrice || 500})
        </button>
      </div>

      {/* ── Membership Fields ── */}
      {bookingType === 'membership' && (
        <>
          <div className="bk-field" style={{ padding: '16px 24px 0' }}>
            <label className="bk-label bk-label-lg">Select facilities</label>
            <div className="bk-tile-grid">
              {['gym', 'cardio', 'zumba'].map((type) => {
                const selected = facilityTypes.includes(type)
                return (
                  <button
                    key={type}
                    type="button"
                    className={`bk-tile${selected ? ' is-selected' : ''}`}
                    onClick={() => toggleFacility(type)}
                  >
                    <div className="bk-tile-title">{FACILITY_LABELS[type]}</div>
                    <div className="bk-tile-price">
                      Rs {PRICING[type].toLocaleString()} / mo
                    </div>
                    {selected && <span className="bk-tile-check">✓</span>}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="bk-field" style={{ padding: '0 24px' }}>
            <label className="bk-label bk-label-lg">Duration</label>
            <div className="bk-tile-grid">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`bk-tile${duration === opt.value ? ' is-selected' : ''}`}
                  onClick={() => setDuration(opt.value)}
                >
                  <div className="bk-tile-title">{opt.label}</div>
                  {opt.discount > 0 && (
                    <div className="bk-tile-price">
                      Save {Math.round(opt.discount * 100)}%
                    </div>
                  )}
                  {duration === opt.value && (
                    <span className="bk-tile-check">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── Day Pass Date ── */}
      {bookingType === 'daypass' && (
        <div className="bk-field" style={{ padding: '16px 24px 0' }}>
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
            {bookingType === 'membership' ? (
              <>
                <strong>🏋️ Pay at the center</strong>
                <p>
                  Your membership will be activated once you pay
                  <strong> Rs {total.toLocaleString()}</strong> at the front desk.
                </p>
              </>
            ) : (
              <>
                <strong>📞 Call the center to confirm</strong>
                <p>
                  Your day pass is reserved. Pay{' '}
                  <strong>Rs {total.toLocaleString()}</strong> in cash when you arrive.
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Summary ── */}
      <div style={{ padding: '0 24px' }}>
        <div className="bk-summary" style={{ margin: 0 }}>
          <SummaryRow
            label="Type"
            value={bookingType === 'membership' ? 'Monthly Membership' : 'Day Pass'}
          />
          {bookingType === 'membership' && (
            <>
              <SummaryRow
                label="Facilities"
                value={facilityTypes.map((t) => FACILITY_LABELS[t]).join(' + ') || '—'}
              />
              <SummaryRow
                label="Duration"
                value={`${durConfig?.months} month${durConfig?.months > 1 ? 's' : ''}`}
              />
              {discount > 0 && (
                <SummaryRow
                  label={`Discount (${Math.round((durConfig?.discount ?? 0) * 100)}%)`}
                  value={`− Rs ${discount.toLocaleString()}`}
                />
              )}
            </>
          )}
          {bookingType === 'daypass' && (
            <SummaryRow label="Date" value={fmtDate(date)} />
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
        disabled={loading || (bookingType === 'membership' && !facilityTypes.length)}
      >
        <GymIcon />
        {loading
          ? 'Processing…'
          : `Confirm · Rs ${total.toLocaleString()}`
        }
      </button>

    </form>
  )
}

export default GymMembershipForm