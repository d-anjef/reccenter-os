import { useState }    from 'react'
import { useNavigate } from 'react-router-dom'
import toast           from 'react-hot-toast'
import { createBookingApi } from '../services/booking.api'
import { showApiError }     from '../../../utils/showApiError'
import {
  initiateKhaltiApi,
  initiateEsewaApi,
} from '../../payment/services/payment.api'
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

const submitEsewaForm = (action, fields) => {
  const form = document.createElement('form')
  form.method = 'POST'; form.action = action
  Object.entries(fields).forEach(([k, v]) => {
    const inp = document.createElement('input')
    inp.type = 'hidden'; inp.name = k; inp.value = v
    form.appendChild(inp)
  })
  document.body.appendChild(form)
  form.submit()
}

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

  const [bookingType, setBookingType] = useState('membership')
  const [facilityTypes, setFacilityTypes] = useState([facility.type])
  const [duration, setDuration]       = useState(30)
  const [date, setDate]               = useState(new Date().toISOString().split('T')[0])
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [loading, setLoading]         = useState(false)

  // Pricing calculations
  const durConfig  = DURATION_OPTIONS.find((d) => d.value === duration)
  const baseMonthly = facilityTypes.reduce((s, t) => s + (PRICING[t] || 0), 0)
  const months     = duration / 30
  const subtotal   = baseMonthly * months
  const discount   = Math.round(subtotal * (durConfig?.discount ?? 0))
  const membershipTotal = subtotal - discount
  const total      = bookingType === 'daypass'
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

      const res = await createBookingApi(payload)
      const result      = res.data?.data
      const booking     = result?.booking
      const refType     = bookingType === 'membership' ? 'membership' : 'booking'
      const refId       = bookingType === 'membership'
        ? result?.membership?._id
        : booking?._id
      const finalAmount = result?.amount ?? total

      if (paymentMethod === 'cash') {
        toast.success(bookingType === 'membership' ? 'Membership created!' : 'Day pass booked!')
        return navigate('/member/bookings')
      }

      if (paymentMethod === 'bank_transfer') {
        return navigate('/member/payment/bank-transfer', {
          state: { bookingId: refId, referenceType: refType, amount: finalAmount },
        })
      }

      const description = `${FACILITY_LABELS[facility.type]} ${bookingType}`

      if (paymentMethod === 'khalti') {
        const gRes = await initiateKhaltiApi({
          referenceType: refType,
          referenceId  : refId,
          amount       : finalAmount,
          description,
        })
        return (window.location.href = gRes.data.data.paymentUrl)
      }

      if (paymentMethod === 'esewa') {
        const gRes = await initiateEsewaApi({
          referenceType: refType,
          referenceId  : refId,
          amount       : finalAmount,
        })
        submitEsewaForm(gRes.data.data.gatewayUrl, gRes.data.data.formData)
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
          <div className="bk-field" style={{ padding: '0 24px' }}>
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
            <label className="bk-label">Duration</label>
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
        <div className="bk-field" style={{ padding: '0 24px' }}>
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

      <div className="bk-divider" style={{ margin: '8px 24px 16px' }} />

      {/* ── Payment ── */}
      <div className="bk-field" style={{ padding: '0 24px' }}>
        <label className="bk-label bk-label-lg">Payment method</label>
        <PaymentMethodSelector
          value={paymentMethod}
          onChange={setPaymentMethod}
        />
      </div>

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
        disabled={loading}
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