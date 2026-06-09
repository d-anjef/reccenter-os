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
import { ClockIcon, CalendarIcon, RepeatIcon } from './BookingIcons'
import '../booking.forms.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const DAYS = [
  { key: 'SUN', label: 'Sun' },
  { key: 'MON', label: 'Mon' },
  { key: 'TUE', label: 'Tue' },
  { key: 'WED', label: 'Wed' },
  { key: 'THU', label: 'Thu' },
  { key: 'FRI', label: 'Fri' },
  { key: 'SAT', label: 'Sat' },
]

const DURATION_OPTIONS = [
  { months: 1,  label: '1 Month',  days: 30,  discount: 0    },
  { months: 3,  label: '3 Months', days: 90,  discount: 0.10 },
  { months: 6,  label: '6 Months', days: 180, discount: 0.15 },
  { months: 12, label: '1 Year',   days: 365, discount: 0.20 },
]

const estimateSlots = (startDate, endDate, daysOfWeek) => {
  if (!startDate || !endDate || !daysOfWeek.length) return 0
  const dayMap = ['SUN','MON','TUE','WED','THU','FRI','SAT']
  let count = 0
  let cur   = new Date(startDate)
  const end = new Date(endDate)
  while (cur <= end) {
    if (daysOfWeek.includes(dayMap[cur.getDay()])) count++
    cur.setDate(cur.getDate() + 1)
  }
  return count
}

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

const RecurringFutsalForm = ({ facility, onBack }) => {
  const navigate = useNavigate()

  const [daysOfWeek,     setDaysOfWeek]     = useState(['MON','THU','SAT'])
  const [startTime,      setStartTime]      = useState('19:00')
  const [startDate,      setStartDate]      = useState(new Date().toISOString().split('T')[0])
  const [durationMonths, setDurationMonths] = useState(3)
  const [paymentMethod,  setPaymentMethod]  = useState('cash')
  const [advanceAmount,  setAdvanceAmount]  = useState(500)
  const [loading,        setLoading]        = useState(false)

  const durConfig  = DURATION_OPTIONS.find((d) => d.months === durationMonths)
  const endDate    = new Date(
    new Date(startDate).getTime() + durConfig.days * 86400000
  ).toISOString().split('T')[0]

  const pricePerSlot = facility.pricingTiers?.[0]?.price ?? 800
  const totalSlots   = estimateSlots(startDate, endDate, daysOfWeek)
  const subtotal     = pricePerSlot * totalSlots
  const discount     = Math.round(subtotal * durConfig.discount)
  const total        = subtotal - discount

  const toggleDay = (day) =>
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!daysOfWeek.length)                   return toast.error('Pick at least one day')
    if (paymentMethod === 'cash' && advanceAmount < 500)
      return toast.error('Minimum advance is Rs 500')

    setLoading(true)
    try {
      const res = await createBookingApi({
        facilityId  : facility._id,
        bookingType : 'futsal_recurring',
        date        : startDate,
        startTime,
        daysOfWeek,
        endDate,
        paymentMethod,
        advancePaid : paymentMethod === 'cash' ? advanceAmount : 0,
      })

      const booking     = res.data?.data?.booking
      const finalAmount = res.data?.data?.amount ?? total

      if (paymentMethod === 'cash') {
        toast.success(`Recurring booking created! ${totalSlots} sessions scheduled.`)
        return navigate('/member/bookings')
      }

      if (paymentMethod === 'bank_transfer') {
        return navigate('/member/payment/bank-transfer', {
          state: { bookingId: booking._id, referenceType: 'booking', amount: finalAmount },
        })
      }

      if (paymentMethod === 'khalti') {
        const gRes = await initiateKhaltiApi({
          referenceType: 'booking',
          referenceId  : booking._id,
          amount       : finalAmount,
          description  : `Recurring futsal — ${daysOfWeek.join(', ')} at ${startTime}`,
        })
        return (window.location.href = gRes.data.data.paymentUrl)
      }

      if (paymentMethod === 'esewa') {
        const gRes = await initiateEsewaApi({
          referenceType: 'booking',
          referenceId  : booking._id,
          amount       : finalAmount,
        })
        submitEsewaForm(gRes.data.data.gatewayUrl, gRes.data.data.formData)
      }
    } catch (err) {
      showApiError(err, 'Recurring booking failed')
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
            <h2 className="bk-card-title">Recurring Futsal</h2>
          </div>
          <p className="bk-card-subtitle">
            Lock in your weekly slot · save {Math.round((durConfig.discount ?? 0.1) * 100)}%
          </p>
        </div>
        <button type="button" className="bk-back-btn" onClick={onBack}>
          ← Back
        </button>
      </div>

      <div className="bk-divider" />

      {/* ── Days of Week ── */}
      <div className="bk-field" style={{ padding: '20px 24px 0' }}>
        <label className="bk-label bk-label-lg">Your weekly days</label>
        <span className="bk-hint" style={{ marginBottom: 8, display: 'block' }}>
          Select the days you'll play every week
        </span>
        <div className="bk-days-grid">
          {DAYS.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={`bk-day${daysOfWeek.includes(key) ? ' is-selected' : ''}`}
              onClick={() => toggleDay(key)}
            >
              <span className="bk-day-label">{label}</span>
              {daysOfWeek.includes(key) && (
                <span className="bk-day-check">✓</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ── Time + Start Date ── */}
      <div className="bk-grid-2" style={{ padding: '0 24px', marginBottom: 0 }}>
        <div className="bk-field" style={{ padding: 0, marginBottom: 0 }}>
          <label className="bk-label">Time slot</label>
          <div className="bk-input-wrap">
            <span className="bk-input-icon"><ClockIcon /></span>
            <input
              type="time"
              className="bk-input"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="bk-field" style={{ padding: 0, marginBottom: 0 }}>
          <label className="bk-label">Start date</label>
          <div className="bk-input-wrap">
            <span className="bk-input-icon"><CalendarIcon /></span>
            <input
              type="date"
              className="bk-input"
              value={startDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>
        </div>
      </div>

      {/* ── Duration ── */}
      <div className="bk-field" style={{ padding: '16px 24px 0' }}>
        <label className="bk-label bk-label-lg">Duration</label>
        <div className="bk-tile-grid">
          {DURATION_OPTIONS.map((opt) => (
            <button
              key={opt.months}
              type="button"
              className={`bk-tile${durationMonths === opt.months ? ' is-selected' : ''}`}
              onClick={() => setDurationMonths(opt.months)}
            >
              <div className="bk-tile-title">{opt.label}</div>
              {opt.discount > 0 && (
                <div className="bk-tile-price">
                  Save {Math.round(opt.discount * 100)}%
                </div>
              )}
              {durationMonths === opt.months && (
                <span className="bk-tile-check">✓</span>
              )}
            </button>
          ))}
        </div>
        <span className="bk-hint">
          Ends {fmtDate(endDate)} · {totalSlots} sessions estimated
        </span>
      </div>

      <div className="bk-divider" style={{ margin: '16px 24px' }} />

      {/* ── Payment ── */}
      <div className="bk-field" style={{ padding: '0 24px' }}>
        <label className="bk-label bk-label-lg">Payment method</label>
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
      </div>

      {paymentMethod === 'cash' && (
        <div className="bk-field" style={{ padding: '0 24px' }}>
          <label className="bk-label">
            Advance amount
            <span style={{ fontWeight: 400, color: 'var(--bf-text-4)', marginLeft: 6, fontSize: 11 }}>
              min Rs 500
            </span>
          </label>
          <input
            type="number"
            className="bk-input"
            style={{ paddingLeft: 12 }}
            value={advanceAmount}
            onChange={(e) => setAdvanceAmount(Number(e.target.value))}
            min={500}
            max={total}
          />
          <span className="bk-hint">
            Remaining Rs {(total - advanceAmount).toLocaleString()} paid per session at venue
          </span>
        </div>
      )}

      {/* ── Summary ── */}
      <div style={{ padding: '16px 24px 0' }}>
        <div className="bk-summary" style={{ margin: 0 }}>
          <SummaryRow label="Activity"       value="Recurring Futsal"           />
          <SummaryRow label="Days"           value={daysOfWeek.join(', ') || '—'} />
          <SummaryRow label="Time"           value={startTime}                  />
          <SummaryRow label="Duration"       value={`${durationMonths} month${durationMonths > 1 ? 's' : ''}`} />
          <SummaryRow label="Total sessions" value={totalSlots}                 />
          <SummaryRow label="Per session"    value={`Rs ${pricePerSlot}`}       />
          <SummaryRow label="Subtotal"       value={`Rs ${subtotal.toLocaleString()}`} />
          {discount > 0 && (
            <SummaryRow label={`Discount (${Math.round(durConfig.discount * 100)}%)`} value={`− Rs ${discount.toLocaleString()}`} />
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
        disabled={loading || !daysOfWeek.length || totalSlots === 0}
      >
        <RepeatIcon />
        {loading
          ? 'Creating recurring booking…'
          : `Confirm · Rs ${total.toLocaleString()}`
        }
      </button>

    </form>
  )
}

export default RecurringFutsalForm