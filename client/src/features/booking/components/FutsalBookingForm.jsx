import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { initiateKhaltiApi, initiateEsewaApi } from '../../payment/services/payment.api'
import { useAuth } from '../../../context/AuthContext'
import {
  createBookingApi,
  getAvailableSlotsApi,
  getLoyaltyStatusApi,
} from '../services/booking.api'
import { showApiError } from '../../../utils/showApiError'
import SlotPicker from './SlotPicker'
import PaymentMethodSelector from '../../payment/components/PaymentMethodSelector'
import RecurringFutsalForm from './RecurringFutsalForm'

const FutsalBookingForm = ({ facility }) => {
  const navigate = useNavigate()
  const { user } = useAuth()

  // ⭐ MODE TOGGLE STATE — was missing
  const [mode, setMode] = useState('single') // 'single' | 'recurring'

  const [fullName, setFullName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [duration, setDuration] = useState(1)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [slots, setSlots] = useState([])
  const [eventBlock, setEventBlock] = useState(null)
  const [loyaltyStatus, setLoyaltyStatus] = useState(null)
  const [useFreeGame, setUseFreeGame] = useState(false)
  const [advanceAmount, setAdvanceAmount] = useState(500)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [loading, setLoading] = useState(false)
  const [slotsLoading, setSlotsLoading] = useState(false)

  // ⭐ Only fetch loyalty for members
  useEffect(() => {
    if (user?.role !== 'member') return

    getLoyaltyStatusApi()
      .then((res) => setLoyaltyStatus(res.data.data))
      .catch(() => {})
  }, [user?.role])

  useEffect(() => {
    if (!date) return
    setSlotsLoading(true)
    setSelectedSlot(null)
    setEventBlock(null)
    getAvailableSlotsApi(facility._id, date)
      .then((res) => {
        const data = res.data?.data || {}
        setSlots(data.slots || [])
        setEventBlock(data.blockedByEvent || null)
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false))
  }, [date, facility._id])

  const pricePerHour = facility.pricingTiers?.[0]?.price || selectedSlot?.price || 800
  const total = useFreeGame ? 0 : pricePerHour * duration

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!selectedSlot) {
      toast.error('Please select a time slot')
      return
    }

    if (paymentMethod === 'cash' && !useFreeGame) {
      if (advanceAmount < 500) {
        toast.error('Minimum advance payment is Rs 500')
        return
      }
      if (advanceAmount > total) {
        toast.error('Advance cannot exceed total amount')
        return
      }
    }

    setLoading(true)
    try {
      const bookingRes = await createBookingApi({
        facilityId: facility._id,
        bookingType: 'futsal_slot',
        date,
        startTime: selectedSlot.startTime,
        players: 10,
        paymentMethod,
        advancePaid: paymentMethod === 'cash' ? advanceAmount : 0,
        useFreeGameReward: useFreeGame,
      })

      const booking = bookingRes.data?.data?.booking
      const finalAmount = bookingRes.data?.data?.amount || total

      if (useFreeGame) {
        toast.success('🎁 Free game booking confirmed!')
        navigate('/member/bookings')
        return
      }

      if (paymentMethod === 'cash') {
        toast.success(`Booking created! Pay Rs ${total - advanceAmount} at venue.`)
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
    } catch (error) {
      showApiError(error, 'Booking failed')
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
        description: `Futsal booking - ${facility.name}`,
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

  const minDate = new Date().toISOString().split('T')[0]
  const maxDate = new Date(
    Date.now() + (facility.advanceBookingDays || 30) * 24 * 60 * 60 * 1000
  )
    .toISOString()
    .split('T')[0]

  const formattedDate = date
    ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—'

  // ⭐ Render recurring form if in recurring mode
  if (mode === 'recurring') {
    return (
      <>
        <div className="bk-mode-toggle">
          <button
            type="button"
            className={`bk-mode-btn ${mode === 'single' ? 'is-active' : ''}`}
            onClick={() => setMode('single')}
          >
            <span className="bk-mode-icon">📅</span>
            <div>
              <strong>Single Session</strong>
              <span>One-time booking</span>
            </div>
          </button>
          <button
            type="button"
            className={`bk-mode-btn ${mode === 'recurring' ? 'is-active' : ''}`}
            onClick={() => setMode('recurring')}
          >
            <span className="bk-mode-icon">🔁</span>
            <div>
              <strong>Recurring</strong>
              <span>Weekly slot · save 10%</span>
            </div>
          </button>
        </div>
        <RecurringFutsalForm facility={facility} onBack={() => setMode('single')} />
      </>
    )
  }

  return (
    <>
      {/* Mode toggle */}
      <div className="bk-mode-toggle">
        <button
          type="button"
          className={`bk-mode-btn ${mode === 'single' ? 'is-active' : ''}`}
          onClick={() => setMode('single')}
        >
          <span className="bk-mode-icon">📅</span>
          <div>
            <strong>Single Session</strong>
            <span>One-time booking</span>
          </div>
        </button>
        <button
          type="button"
          className={`bk-mode-btn ${mode === 'recurring' ? 'is-active' : ''}`}
          onClick={() => setMode('recurring')}
        >
          <span className="bk-mode-icon">🔁</span>
          <div>
            <strong>Recurring</strong>
            <span>Weekly slot · save 10%</span>
          </div>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="bk-card">
        {/* Header */}
        <div className="bk-card-head">
          <div>
            <div className="bk-card-title-row">
              <span className="bk-accent" />
              <h2 className="bk-title">Book a Futsal Session</h2>
            </div>
            <p className="bk-subtitle">Choose date and time slot</p>
          </div>
          <span className="bk-price-pill">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M9 12h6M12 9v6" />
            </svg>
            Rs {pricePerHour} / hr
          </span>
        </div>

        <div className="bk-divider" />

        {/* Event Block Banner */}
        {eventBlock && (
          <div className="bk-event-banner">
            <div className="bk-event-banner-icon">🎪</div>
            <div className="bk-event-banner-text">
              <strong>{eventBlock.name}</strong>
              <p>
                {eventBlock.startTime
                  ? `Booked ${eventBlock.startTime} – ${eventBlock.endTime} on this day`
                  : 'Facility reserved for this event all day'}
              </p>
            </div>
          </div>
        )}

        {/* Loyalty banner */}
        {loyaltyStatus && loyaltyStatus.freeGamesAvailable > 0 && (
          <div className="bk-loyalty-banner">
            <div>
              <strong>🎁 {loyaltyStatus.freeGamesAvailable} free game(s) available!</strong>
              <p>Redeem your loyalty reward on this booking.</p>
            </div>
            <label className="bk-toggle">
              <input
                type="checkbox"
                checked={useFreeGame}
                onChange={(e) => {
                  setUseFreeGame(e.target.checked)
                  setAdvanceAmount(e.target.checked ? 0 : 500)
                  if (e.target.checked) setPaymentMethod('cash')
                }}
              />
              <span>Use free game</span>
            </label>
          </div>
        )}

        {/* Name & Phone */}
        <div className="bk-grid-2">
          <div className="bk-field">
            <label className="bk-label">Full name</label>
            <div className="bk-input-wrap">
              <svg className="bk-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                type="text"
                className="bk-input"
                placeholder="Your name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="bk-field">
            <label className="bk-label">Phone</label>
            <div className="bk-input-wrap">
              <svg className="bk-input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <input
                type="tel"
                className="bk-input"
                placeholder="977 98XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Date & Duration */}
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
                value={date}
                onChange={(e) => setDate(e.target.value)}
                min={minDate}
                max={maxDate}
                required
              />
            </div>
          </div>

          <div className="bk-field">
            <label className="bk-label">Duration</label>
            <div className="bk-input-wrap">
              <select
                className="bk-input bk-select"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                <option value={1}>1 hour</option>
                <option value={2}>2 hours</option>
                <option value={3}>3 hours</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bk-divider" />

        {/* Slot picker OR full-day event takeover */}
<div className="bk-field">
  <label className="bk-label bk-label-lg">Pick a time slot</label>
  {slotsLoading ? (
    <div className="bk-loading-slots">
      <div className="spinner-dark" />
    </div>
  ) : eventBlock && eventBlock.blockType === 'full_day' ? (
    // ⭐ FULL-DAY EVENT — replace slot grid entirely
    <EventTakeoverCard event={eventBlock} />
  ) : (
    <>
      {/* Time-range event banner (above slots, slots still shown) */}
      {eventBlock && eventBlock.blockType === 'time_range' && (
        <div className="bk-event-strip">
          <span className="bk-event-strip-icon">🎪</span>
          <div className="bk-event-strip-text">
            <strong>{eventBlock.name}</strong>
            <span>Reserved {eventBlock.startTime} – {eventBlock.endTime}</span>
          </div>
        </div>
      )}

      <SlotPicker
        slots={slots}
        selectedSlot={selectedSlot}
        onSelectSlot={setSelectedSlot}
      />
      <div className="bk-legend">
  <span className="bk-legend-item">
    <span className="bk-dot bk-dot-available" />
    Available
  </span>
  <span className="bk-legend-item">
    <span className="bk-dot bk-dot-booked" />
    Booked
  </span>
  {date === new Date().toISOString().split('T')[0] && (
    <span className="bk-legend-item">
      <span className="bk-dot bk-dot-past" />
      Past
    </span>
  )}
  <span className="bk-legend-item">
    <span className="bk-dot bk-dot-closed" />
    Closed
  </span>
  {eventBlock && (
    <span className="bk-legend-item">
      <span className="bk-dot bk-dot-event" />
      Event
    </span>
  )}
</div>
    </>
  )}
</div>

        {/* Payment + advance */}
        {selectedSlot && !useFreeGame && (
          <>
            <div className="bk-divider" />

            <div className="bk-field">
              <label className="bk-label bk-label-lg">Choose payment method</label>
              <PaymentMethodSelector
                value={paymentMethod}
                onChange={setPaymentMethod}
                dark
              />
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
                <small className="bk-hint">Remaining Rs {total - advanceAmount} at venue</small>
              </div>
            )}
          </>
        )}

        {/* Summary */}
        <div className="bk-summary">
          <SummaryRow label="Activity" value="Futsal" />
          <SummaryRow label="Date" value={formattedDate} />
          <SummaryRow label="Time slot" value={selectedSlot ? selectedSlot.startTime : '—'} />
          <SummaryRow label="Duration" value={`${duration} hr`} />
          {useFreeGame && <SummaryRow label="Free Game" value="✓ Applied" />}
          <div className="bk-summary-total">
            <span>Total</span>
            <span className="bk-summary-total-value">Rs {total}</span>
          </div>
        </div>

        {/* Confirm */}
        <button
          type="submit"
          className="bk-confirm-btn"
          disabled={loading || !selectedSlot}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          {loading ? 'Booking…' : useFreeGame ? 'Confirm free game' : 'Confirm booking'}
        </button>
      </form>
    </>
  )
}

const SummaryRow = ({ label, value }) => (
  <div className="bk-summary-row">
    <span className="bk-summary-label">{label}</span>
    <span className="bk-summary-value">{value}</span>
  </div>
)

// ─── Event Takeover Card (when full day is blocked) ─────────
const EventTakeoverCard = ({ event }) => (
  <div className="bk-event-takeover">
    {event.posterImage && (
      <div className="bk-event-takeover-poster">
        <img src={event.posterImage} alt={event.name} />
      </div>
    )}

    <div className="bk-event-takeover-body">
      <div className="bk-event-takeover-badge">🎪 ALL DAY EVENT</div>
      <h3 className="bk-event-takeover-title">{event.name}</h3>

      {event.description && (
        <p className="bk-event-takeover-desc">{event.description}</p>
      )}

      <div className="bk-event-takeover-meta">
        <div className="bk-event-takeover-row">
          <span>📅 Date</span>
          <strong>
            {event.startDate === event.endDate
              ? new Date(event.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
              : `${new Date(event.startDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${new Date(event.endDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`
            }
          </strong>
        </div>

        {event.organizer && (
          <div className="bk-event-takeover-row">
            <span>👤 Organizer</span>
            <strong>{event.organizer}</strong>
          </div>
        )}

        {event.contactPhone && (
          <div className="bk-event-takeover-row">
            <span>📞 Contact</span>
            <strong>{event.contactPhone}</strong>
          </div>
        )}

        {event.registrationFee > 0 && (
          <div className="bk-event-takeover-row">
            <span>💰 Entry Fee</span>
            <strong>Rs {event.registrationFee.toLocaleString()}</strong>
          </div>
        )}
      </div>

      {event.registrationLink && (
        <a
          href={event.registrationLink}
          target="_blank"
          rel="noopener noreferrer"
          className="bk-event-takeover-cta"
        >
          🎟️ Register for Event →
        </a>
      )}

      <div className="bk-event-takeover-note">
        <strong>This facility is reserved for the event all day.</strong>
        <span>Try a different date to book your own session.</span>
      </div>
    </div>
  </div>
)
export default FutsalBookingForm