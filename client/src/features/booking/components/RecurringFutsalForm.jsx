import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { createBookingApi } from '../services/booking.api'
import { showApiError } from '../../../utils/showApiError'
import { initiateKhaltiApi, initiateEsewaApi } from '../../payment/services/payment.api'
import PaymentMethodSelector from '../../payment/components/PaymentMethodSelector'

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
  { months: 1, label: '1 month',  days: 30  },
  { months: 3, label: '3 months', days: 90  },
  { months: 6, label: '6 months', days: 180 },
  { months: 12, label: '1 year',  days: 365 },
]

const RecurringFutsalForm = ({ facility, onBack }) => {
  const navigate = useNavigate()

  const [daysOfWeek, setDaysOfWeek] = useState(['MON', 'THU', 'SAT'])
  const [startTime, setStartTime] = useState('19:00')
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [durationMonths, setDurationMonths] = useState(3)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [advanceAmount, setAdvanceAmount] = useState(500)
  const [loading, setLoading] = useState(false)

  const durationConfig = DURATION_OPTIONS.find((d) => d.months === durationMonths)
  const endDate = new Date(
    new Date(startDate).getTime() + durationConfig.days * 24 * 60 * 60 * 1000
  ).toISOString().split('T')[0]

  const pricePerSlot = facility.pricingTiers?.[0]?.price || 800
  const totalSlots = estimateSlots(startDate, endDate, daysOfWeek)
  const subtotal = pricePerSlot * totalSlots
  const discount = Math.round(subtotal * 0.10)
  const total = subtotal - discount

  const toggleDay = (day) => {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (daysOfWeek.length === 0) {
      toast.error('Pick at least one day of the week')
      return
    }

    if (paymentMethod === 'cash' && advanceAmount < 500) {
      toast.error('Minimum advance payment is Rs 500')
      return
    }

    setLoading(true)
    try {
      const res = await createBookingApi({
        facilityId: facility._id,
        bookingType: 'futsal_recurring',
        date: startDate,
        startTime,
        daysOfWeek,
        endDate,
        paymentMethod,
        advancePaid: paymentMethod === 'cash' ? advanceAmount : 0,
      })

      const booking = res.data?.data?.booking
      const finalAmount = res.data?.data?.amount || total

      if (paymentMethod === 'cash') {
        toast.success(`Recurring booking created! ${totalSlots} sessions scheduled.`)
        navigate('/member/bookings')
        return
      }

      if (paymentMethod === 'bank_transfer') {
        navigate('/member/payment/bank-transfer', {
          state: {
            bookingId: booking._id,
            referenceType: 'booking',
            amount: finalAmount,
          },
        })
        return
      }

      await routePayment(paymentMethod, booking, finalAmount)
    } catch (err) {
      showApiError(err, 'Recurring booking failed')
    } finally {
      setLoading(false)
    }
  }

  const routePayment = async (method, booking, amount) => {
    if (method === 'khalti') {
      const res = await initiateKhaltiApi({
        referenceType: 'booking',
        referenceId: booking._id,
        amount,
        description: `Recurring futsal — ${daysOfWeek.join(', ')} at ${startTime}`,
      })
      window.location.href = res.data.data.paymentUrl
      return
    }
    if (method === 'esewa') {
      const res = await initiateEsewaApi({
        referenceType: 'booking',
        referenceId: booking._id,
        amount,
      })
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = res.data.data.gatewayUrl
      Object.entries(res.data.data.formData).forEach(([key, value]) => {
        const input = document.createElement('input')
        input.type = 'hidden'
        input.name = key
        input.value = value
        form.appendChild(input)
      })
      document.body.appendChild(form)
      form.submit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bk-card">
      {/* Header */}
      <div className="bk-card-head">
        <div>
          <div className="bk-card-title-row">
            <span className="bk-accent" />
            <h2 className="bk-title">Recurring Futsal</h2>
          </div>
          <p className="bk-subtitle">Lock in your weekly slot · save 10%</p>
        </div>
        <button type="button" className="bk-back-btn" onClick={onBack}>
          ← Back
        </button>
      </div>

      <div className="bk-divider" />

      {/* Days of week */}
      <div className="bk-field">
        <label className="bk-label bk-label-lg">Pick your days</label>
        <p className="bk-hint" style={{ marginBottom: '0.75rem' }}>
          Select the days you want to play every week
        </p>
        <div className="bk-days-grid">
          {DAYS.map((d) => (
            <button
              key={d.key}
              type="button"
              className={`bk-day ${daysOfWeek.includes(d.key) ? 'is-selected' : ''}`}
              onClick={() => toggleDay(d.key)}
            >
              <span className="bk-day-label">{d.label}</span>
              {daysOfWeek.includes(d.key) && <span className="bk-day-check">✓</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Time + Start Date */}
      <div className="bk-grid-2">
        <div className="bk-field">
          <label className="bk-label">Time slot</label>
          <div className="bk-input-wrap">
            <svg className="bk-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <input
              type="time"
              className="bk-input"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="bk-field">
          <label className="bk-label">Start date</label>
          <div className="bk-input-wrap">
            <svg className="bk-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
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

      {/* Duration */}
      <div className="bk-field">
        <label className="bk-label bk-label-lg">Duration</label>
        <div className="bk-tile-grid">
          {DURATION_OPTIONS.map((d) => (
            <button
              key={d.months}
              type="button"
              className={`bk-tile ${durationMonths === d.months ? 'is-selected' : ''}`}
              onClick={() => setDurationMonths(d.months)}
            >
              <div className="bk-tile-title">{d.label}</div>
              {durationMonths === d.months && <span className="bk-tile-check">✓</span>}
            </button>
          ))}
        </div>
        <p className="bk-hint" style={{ marginTop: '0.5rem' }}>
          Ends on {new Date(endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
        </p>
      </div>

      <div className="bk-divider" />

      {/* Payment method */}
      <div className="bk-field">
        <label className="bk-label bk-label-lg">Choose payment method</label>
        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} dark />
      </div>

      {paymentMethod === 'cash' && (
        <div className="bk-field">
          <label className="bk-label">Advance amount (min Rs 500)</label>
          <div className="bk-input-wrap">
            <input
              type="number"
              className="bk-input"
              value={advanceAmount}
              onChange={(e) => setAdvanceAmount(Number(e.target.value))}
              min={500}
              max={total}
              required
            />
          </div>
          <small className="bk-hint">Remaining Rs {total - advanceAmount} paid per session at venue</small>
        </div>
      )}

      {/* Summary */}
      <div className="bk-summary">
        <SummaryRow label="Activity" value="Recurring Futsal" />
        <SummaryRow label="Days" value={daysOfWeek.length > 0 ? daysOfWeek.join(', ') : '—'} />
        <SummaryRow label="Time" value={startTime} />
        <SummaryRow label="Duration" value={`${durationMonths} month(s)`} />
        <SummaryRow label="Total sessions" value={totalSlots} />
        <SummaryRow label="Per session" value={`Rs ${pricePerSlot}`} />
        <SummaryRow label="Subtotal" value={`Rs ${subtotal.toLocaleString()}`} />
        <SummaryRow label="Discount (10%)" value={`- Rs ${discount.toLocaleString()}`} />
        <div className="bk-summary-total">
          <span>Total</span>
          <span className="bk-summary-total-value">Rs {total.toLocaleString()}</span>
        </div>
      </div>

      {/* Confirm */}
      <button
        type="submit"
        className="bk-confirm-btn"
        disabled={loading || daysOfWeek.length === 0 || totalSlots === 0}
      >
        {loading ? 'Creating recurring booking…' : `Confirm · Rs ${total.toLocaleString()}`}
      </button>
    </form>
  )
}

// Helper: estimate total slots for the given date range and days
const estimateSlots = (startDate, endDate, daysOfWeek) => {
  if (!startDate || !endDate || daysOfWeek.length === 0) return 0

  let count = 0
  let current = new Date(startDate)
  const end = new Date(endDate)
  const dayMap = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  while (current <= end) {
    if (daysOfWeek.includes(dayMap[current.getDay()])) count++
    current.setDate(current.getDate() + 1)
  }
  return count
}

const SummaryRow = ({ label, value }) => (
  <div className="bk-summary-row">
    <span className="bk-summary-label">{label}</span>
    <span className="bk-summary-value">{value}</span>
  </div>
)

export default RecurringFutsalForm