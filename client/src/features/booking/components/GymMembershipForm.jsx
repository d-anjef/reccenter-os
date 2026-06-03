import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBookingApi } from '../services/booking.api'

const PRICING = { gym: 2000, cardio: 1000, zumba: 1000 }
const FACILITY_LABELS = { gym: 'Gym', cardio: 'Cardio', zumba: 'Zumba' }

const GymMembershipForm = ({ facility }) => {
  const navigate = useNavigate()
  const [bookingType, setBookingType] = useState('membership')
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    facilityTypes: [facility.type],
    duration: 30,
    paymentMethod: 'cash',
  })
  const [loading, setLoading] = useState(false)

  const baseMonthly = formData.facilityTypes.reduce((s, t) => s + (PRICING[t] || 0), 0)
  const months = formData.duration / 30
  const discount = formData.duration === 90 ? 0.1 : formData.duration === 180 ? 0.15 : 0
  const membershipTotal = Math.round(baseMonthly * months * (1 - discount))
  const total = bookingType === 'daypass' ? facility.dayPassPrice || 500 : membershipTotal

  const toggle = (type) => {
    setFormData((prev) => ({
      ...prev,
      facilityTypes: prev.facilityTypes.includes(type)
        ? prev.facilityTypes.filter((t) => t !== type)
        : [...prev.facilityTypes, type],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (bookingType === 'membership' && formData.facilityTypes.length === 0) {
      alert('Please select at least one facility')
      return
    }
    setLoading(true)
    try {
      const payload = {
        facilityId: facility._id,
        bookingType:
          bookingType === 'daypass' ? `${facility.type}_daypass` : `${facility.type}_membership`,
        date: formData.date,
        paymentMethod: formData.paymentMethod,
      }
      if (bookingType === 'membership') {
        payload.facilityTypes = formData.facilityTypes
        payload.duration = formData.duration
      }
      await createBookingApi(payload)
      alert(bookingType === 'membership' ? 'Membership created!' : 'Day pass booked!')
      navigate('/member/bookings')
    } catch (error) {
      alert(error.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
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
            <h2 className="bk-title">Book {FACILITY_LABELS[facility.type] || facility.name}</h2>
          </div>
          <p className="bk-subtitle">Monthly membership or one-time day pass</p>
        </div>
        <span className="bk-price-pill">Rs {PRICING[facility.type] || 1000} / mo</span>
      </div>

      <div className="bk-divider" />

      <div className="bk-segment">
        <button
          type="button"
          className={`bk-seg-btn ${bookingType === 'membership' ? 'is-active' : ''}`}
          onClick={() => setBookingType('membership')}
        >
          Monthly Membership
        </button>
        <button
          type="button"
          className={`bk-seg-btn ${bookingType === 'daypass' ? 'is-active' : ''}`}
          onClick={() => setBookingType('daypass')}
        >
          Day Pass (Rs {facility.dayPassPrice || 500})
        </button>
      </div>

      {bookingType === 'membership' ? (
        <>
          <div className="bk-field">
            <label className="bk-label bk-label-lg">Select facilities</label>
            <div className="bk-tile-grid">
              {['gym', 'cardio', 'zumba'].map((type) => {
                const selected = formData.facilityTypes.includes(type)
                return (
                  <button
                    key={type}
                    type="button"
                    className={`bk-tile ${selected ? 'is-selected' : ''}`}
                    onClick={() => toggle(type)}
                  >
                    <div className="bk-tile-title">{FACILITY_LABELS[type]}</div>
                    <div className="bk-tile-price">Rs {PRICING[type]}/mo</div>
                    {selected && <span className="bk-tile-check">✓</span>}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="bk-field">
            <label className="bk-label">Duration</label>
            <div className="bk-input-wrap">
              <select
                className="bk-input bk-select"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
              >
                <option value={30}>1 Month</option>
                <option value={90}>3 Months (10% off)</option>
                <option value={180}>6 Months (15% off)</option>
              </select>
            </div>
          </div>
        </>
      ) : (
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
      )}

      <div className="bk-divider" />

      <div className="bk-field">
        <label className="bk-label">Payment method</label>
        <div className="bk-input-wrap">
          <select
            className="bk-input bk-select"
            value={formData.paymentMethod}
            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
          >
            <option value="cash">Cash (Pay at counter)</option>
            <option value="khalti">Khalti</option>
            <option value="esewa">eSewa</option>
          </select>
        </div>
      </div>

      <div className="bk-summary">
        <SummaryRow
          label="Type"
          value={bookingType === 'membership' ? 'Monthly Membership' : 'Day Pass'}
        />
        {bookingType === 'membership' && (
          <>
            <SummaryRow
              label="Facilities"
              value={formData.facilityTypes.map((t) => FACILITY_LABELS[t]).join(', ') || '—'}
            />
            <SummaryRow label="Duration" value={`${formData.duration / 30} month(s)`} />
            {discount > 0 && <SummaryRow label="Discount" value={`${discount * 100}%`} />}
          </>
        )}
        {bookingType === 'daypass' && <SummaryRow label="Date" value={formattedDate} />}
        <div className="bk-summary-total">
          <span>Total</span>
          <span className="bk-summary-total-value">Rs {total}</span>
        </div>
      </div>

      <button type="submit" className="bk-confirm-btn" disabled={loading}>
        {loading ? 'Processing…' : `Confirm · Rs ${total}`}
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

export default GymMembershipForm