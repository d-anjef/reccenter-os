import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { createBookingApi } from '../services/booking.api'
import { showApiError } from '../../../utils/showApiError'
import { initiateKhaltiApi, initiateEsewaApi } from '../../payment/services/payment.api'
import PaymentMethodSelector from '../../payment/components/PaymentMethodSelector'

const TICKET_LABELS = { child: 'Child', student: 'Student', adult: 'Adult' }
const DEFAULT_PRICES = { child: 150, student: 200, adult: 250 }

const SwimmingBookingForm = ({ facility }) => {
  const navigate = useNavigate()
  const [bookingType, setBookingType] = useState('ticket')
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    ticketCategory: 'adult',
    numberOfPeople: 1,
    studentIdNumber: '',
    paymentMethod: 'cash',
  })
  const [loading, setLoading] = useState(false)

  const getPrice = (cat) => {
    const t = facility.ticketPricing?.find((x) => x.category === cat)
    return t?.price ?? DEFAULT_PRICES[cat]
  }

  // ⭐ FIX: define `total` BEFORE handleSubmit uses it
  const calculatePrice = () => {
    if (bookingType === 'training') return 3500
    const base = getPrice(formData.ticketCategory) * formData.numberOfPeople
    let discount = 0
    if (formData.numberOfPeople >= 50) discount = 15
    else if (formData.numberOfPeople >= 10) discount = 10
    return Math.round(base - (base * discount) / 100)
  }

  const total = calculatePrice()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        facilityId: facility._id,
        bookingType: bookingType === 'training' ? 'swimming_training' : 'swimming_ticket',
        date: formData.date,
        startTime: formData.startTime,
        paymentMethod: formData.paymentMethod,
      }

      if (bookingType === 'ticket') {
        payload.ticketCategory = formData.ticketCategory
        payload.numberOfPeople = formData.numberOfPeople
        if (formData.ticketCategory === 'student') {
          payload.studentIdNumber = formData.studentIdNumber
        }
      }

      const res = await createBookingApi(payload)
      const booking = res.data?.data?.booking
      const finalAmount = res.data?.data?.amount || total

      // ─── Route by payment method ─────────────────────
      if (formData.paymentMethod === 'cash') {
        toast.success(bookingType === 'training' ? 'Training package booked!' : 'Ticket booked!')
        navigate('/member/bookings')
        return
      }

      if (formData.paymentMethod === 'bank_transfer') {
        navigate('/member/payment/bank-transfer', {
          state: {
            bookingId: booking._id,
            referenceType: 'booking',
            amount: finalAmount,
          },
        })
        return
      }

      await routePayment(formData.paymentMethod, booking, finalAmount,
        bookingType === 'training' ? 'Swimming training package' : 'Swimming ticket')
    } catch (err) {
      showApiError(err, 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const routePayment = async (method, booking, amount, description) => {
    if (method === 'khalti') {
      const res = await initiateKhaltiApi({
        referenceType: 'booking',
        referenceId: booking._id,
        amount,
        description,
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
      submitEsewaForm(res.data.data.gatewayUrl, res.data.data.formData)
    }
  }

  const submitEsewaForm = (action, fields) => {
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = action
    Object.entries(fields).forEach(([key, value]) => {
      const input = document.createElement('input')
      input.type = 'hidden'
      input.name = key
      input.value = value
      form.appendChild(input)
    })
    document.body.appendChild(form)
    form.submit()
  }

  const formattedDate = formData.date
    ? new Date(formData.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—'

  return (
    <form onSubmit={handleSubmit} className="bk-card">
      <div className="bk-card-head">
        <div>
          <div className="bk-card-title-row">
            <span className="bk-accent" />
            <h2 className="bk-title">Book Swimming</h2>
          </div>
          <p className="bk-subtitle">Day pass tickets or training packages</p>
        </div>
        <span className="bk-price-pill">
          {bookingType === 'training' ? 'Rs 3,500 / month' : `from Rs ${Math.min(...['child', 'student', 'adult'].map(getPrice))}`}
        </span>
      </div>

      <div className="bk-divider" />

      {/* Type segment */}
      <div className="bk-segment">
        <button
          type="button"
          className={`bk-seg-btn ${bookingType === 'ticket' ? 'is-active' : ''}`}
          onClick={() => setBookingType('ticket')}
        >
          Day Pass Ticket
        </button>
        <button
          type="button"
          className={`bk-seg-btn ${bookingType === 'training' ? 'is-active' : ''}`}
          onClick={() => setBookingType('training')}
        >
          Training Package
        </button>
      </div>

      {/* Date & time */}
      <div className="bk-grid-2">
        <div className="bk-field">
          <label className="bk-label">Date</label>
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
              value={formData.date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="bk-field">
          <label className="bk-label">Time</label>
          <div className="bk-input-wrap">
            <svg className="bk-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <input
              type="time"
              className="bk-input"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              required
            />
          </div>
        </div>
      </div>

      {bookingType === 'ticket' && (
        <>
          <div className="bk-divider" />

          <div className="bk-field">
            <label className="bk-label bk-label-lg">Ticket category</label>
            <div className="bk-tile-grid">
              {['child', 'student', 'adult'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`bk-tile ${formData.ticketCategory === cat ? 'is-selected' : ''}`}
                  onClick={() => setFormData({ ...formData, ticketCategory: cat })}
                >
                  <div className="bk-tile-title">{TICKET_LABELS[cat]}</div>
                  <div className="bk-tile-price">Rs {getPrice(cat)}</div>
                </button>
              ))}
            </div>
          </div>

          {formData.ticketCategory === 'student' && (
            <div className="bk-field">
              <label className="bk-label">Student ID number</label>
              <div className="bk-input-wrap">
                <input
                  type="text"
                  className="bk-input"
                  value={formData.studentIdNumber}
                  onChange={(e) => setFormData({ ...formData, studentIdNumber: e.target.value })}
                  placeholder="Will be verified at counter"
                  required
                />
              </div>
            </div>
          )}

          <div className="bk-field">
            <label className="bk-label bk-label-lg">Number of people</label>
            <div className="bk-counter">
              <button
                type="button"
                className="bk-counter-btn"
                onClick={() =>
                  setFormData({ ...formData, numberOfPeople: Math.max(1, formData.numberOfPeople - 1) })
                }
              >
                −
              </button>
              <span className="bk-counter-value">{formData.numberOfPeople}</span>
              <button
                type="button"
                className="bk-counter-btn"
                onClick={() => setFormData({ ...formData, numberOfPeople: formData.numberOfPeople + 1 })}
              >
                +
              </button>
              <span className="bk-counter-hint">10+ = 10% off · 50+ = 15% off</span>
            </div>
            {formData.numberOfPeople >= 10 && (
              <div className="bk-discount-tag">
                🎉 {formData.numberOfPeople >= 50 ? '15%' : '10%'} group discount applied
              </div>
            )}
          </div>
        </>
      )}

      <div className="bk-divider" />

      <div className="bk-field">
        <label className="bk-label bk-label-lg">Choose payment method</label>
        <PaymentMethodSelector
          value={formData.paymentMethod}
          onChange={(method) => setFormData({ ...formData, paymentMethod: method })}
          dark
        />
      </div>

      <div className="bk-summary">
        <SummaryRow label="Activity" value={bookingType === 'training' ? 'Swimming Training' : 'Swimming Day Pass'} />
        <SummaryRow label="Date" value={formattedDate} />
        <SummaryRow label="Time" value={formData.startTime} />
        {bookingType === 'ticket' && (
          <>
            <SummaryRow label="Category" value={TICKET_LABELS[formData.ticketCategory]} />
            <SummaryRow label="People" value={formData.numberOfPeople} />
          </>
        )}
        <div className="bk-summary-total">
          <span>Total</span>
          <span className="bk-summary-total-value">Rs {total}</span>
        </div>
      </div>

      <button type="submit" className="bk-confirm-btn" disabled={loading}>
        {loading ? 'Booking…' : `Confirm booking · Rs ${total}`}
      </button>
    </form>
  )
}

const SummaryRow = ({ label, value }) => (
  <div className="bk-summary-row">
    <span className="bk-summary-label">{label}</span>
    <span className="bk-summary-value">{value}</span>
  </div>
)

export default SwimmingBookingForm