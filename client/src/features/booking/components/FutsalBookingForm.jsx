import { useState, useEffect }   from 'react'
import { useNavigate }            from 'react-router-dom'
import toast                      from 'react-hot-toast'
import { initiateKhaltiApi, initiateEsewaApi } from '../../payment/services/payment.api'
import { useAuth }                from '../../../context/AuthContext'
import {
  createBookingApi,
  getAvailableSlotsApi,
  getLoyaltyStatusApi,
} from '../services/booking.api'
import { showApiError }           from '../../../utils/showApiError'
import SlotPicker                 from './SlotPicker'
import PaymentMethodSelector      from '../../payment/components/PaymentMethodSelector'
import RecurringFutsalForm        from './RecurringFutsalForm'
import {
  CalendarIcon, RepeatIcon,
  UserIcon, PhoneIcon, PricingIcon, EventIcon,
} from './BookingIcons'
import '../booking.forms.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const submitEsewaForm = (action, fields) => {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = action
  Object.entries(fields).forEach(([key, value]) => {
    const input = document.createElement('input')
    input.type = 'hidden'; input.name = key; input.value = value
    form.appendChild(input)
  })
  document.body.appendChild(form)
  form.submit()
}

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

const FutsalBookingForm = ({ facility }) => {
  const navigate    = useNavigate()
  const { user }    = useAuth()

  const [mode, setMode]                   = useState('single')
  const [fullName, setFullName]           = useState(user?.name || '')
  const [phone, setPhone]                 = useState(user?.phone || '')
  const [date, setDate]                   = useState(new Date().toISOString().split('T')[0])
  const [duration, setDuration]           = useState(1)
  const [selectedSlot, setSelectedSlot]   = useState(null)
  const [slots, setSlots]                 = useState([])
  const [eventBlock, setEventBlock]       = useState(null)
  const [loyaltyStatus, setLoyaltyStatus] = useState(null)
  const [useFreeGame, setUseFreeGame]     = useState(false)
  const [advanceAmount, setAdvanceAmount] = useState(500)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [loading, setLoading]             = useState(false)
  const [slotsLoading, setSlotsLoading]   = useState(false)

  // Fetch loyalty status for members
  useEffect(() => {
    if (user?.role !== 'member') return
    getLoyaltyStatusApi()
      .then((res) => setLoyaltyStatus(res.data?.data))
      .catch(() => {})
  }, [user?.role])

  // Fetch available slots when date changes
  useEffect(() => {
    if (!date) return
    setSlotsLoading(true)
    setSelectedSlot(null)
    setEventBlock(null)
    getAvailableSlotsApi(facility._id, date)
      .then((res) => {
        const data = res.data?.data ?? {}
        setSlots(data.slots ?? [])
        setEventBlock(data.blockedByEvent ?? null)
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false))
  }, [date, facility._id])

  const pricePerHour = facility.pricingTiers?.[0]?.price
    ?? selectedSlot?.price
    ?? 800
  const total    = useFreeGame ? 0 : pricePerHour * duration
  const minDate  = new Date().toISOString().split('T')[0]
  const maxDate  = new Date(
    Date.now() + (facility.advanceBookingDays || 30) * 86400000
  ).toISOString().split('T')[0]

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedSlot) return toast.error('Please select a time slot')
    if (paymentMethod === 'cash' && !useFreeGame) {
      if (advanceAmount < 500)  return toast.error('Minimum advance is Rs 500')
      if (advanceAmount > total) return toast.error('Advance cannot exceed total')
    }

    setLoading(true)
    try {
      const res = await createBookingApi({
        facilityId       : facility._id,
        bookingType      : 'futsal_slot',
        date,
        startTime        : selectedSlot.startTime,
        players          : 10,
        paymentMethod,
        advancePaid      : paymentMethod === 'cash' ? advanceAmount : 0,
        useFreeGameReward: useFreeGame,
      })

      const booking     = res.data?.data?.booking
      const finalAmount = res.data?.data?.amount ?? total

      if (useFreeGame) {
        toast.success('Free game booking confirmed!')
        return navigate('/member/bookings')
      }

      if (paymentMethod === 'cash') {
        toast.success(`Booking created! Pay Rs ${total - advanceAmount} at venue.`)
        return navigate('/member/bookings')
      }

      if (paymentMethod === 'bank_transfer') {
        return navigate('/member/payment/bank-transfer', {
          state: { bookingId: booking._id, referenceType: 'booking', amount: finalAmount },
        })
      }

      // Online gateway
      if (paymentMethod === 'khalti') {
        const gRes = await initiateKhaltiApi({
          referenceType: 'booking',
          referenceId  : booking._id,
          amount       : finalAmount,
          description  : `Futsal booking — ${facility.name}`,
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
      showApiError(err, 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  // ── Recurring mode ──
  if (mode === 'recurring') {
    return (
      <>
        <ModeToggle mode={mode} setMode={setMode} />
        <RecurringFutsalForm facility={facility} onBack={() => setMode('single')} />
      </>
    )
  }

  return (
    <>
      <ModeToggle mode={mode} setMode={setMode} />

      <form onSubmit={handleSubmit} className="bk-card">

        {/* ── Header ── */}
        <div className="bk-card-head">
          <div>
            <div className="bk-card-title-row">
              <span className="bk-accent" />
              <h2 className="bk-card-title">Book a Futsal Session</h2>
            </div>
            <p className="bk-card-subtitle">Choose your date and time slot</p>
          </div>
          <span className="bk-price-pill">
            <PricingIcon />
            Rs {pricePerHour} / hr
          </span>
        </div>

        <div className="bk-divider" />

        {/* ── Event Banner ── */}
        {eventBlock && (
          <div className="bk-event-banner">
            <div className="bk-event-banner-icon"><EventIcon /></div>
            <div className="bk-event-banner-text">
              <strong>{eventBlock.name}</strong>
              <p>
                {eventBlock.startTime
                  ? `Reserved ${eventBlock.startTime} – ${eventBlock.endTime}`
                  : 'Facility reserved all day'
                }
              </p>
            </div>
          </div>
        )}

        {/* ── Loyalty Banner ── */}
        {loyaltyStatus?.freeGamesAvailable > 0 && (
          <div className="bk-loyalty-banner">
            <div>
              <strong>
                {loyaltyStatus.freeGamesAvailable} free game{loyaltyStatus.freeGamesAvailable > 1 ? 's' : ''} available!
              </strong>
              <p>Redeem your loyalty reward on this booking</p>
            </div>
            <label className="bk-toggle">
              <input
                type="checkbox"
                checked={useFreeGame}
                onChange={(e) => {
                  setUseFreeGame(e.target.checked)
                  if (e.target.checked) { setAdvanceAmount(0); setPaymentMethod('cash') }
                  else setAdvanceAmount(500)
                }}
              />
              <span>Use free game</span>
            </label>
          </div>
        )}

        {/* ── Name & Phone ── */}
        <div className="bk-grid-2" style={{ padding: '20px 24px 0', marginBottom: 0 }}>
          <div className="bk-field" style={{ padding: 0, marginBottom: 0 }}>
            <label className="bk-label">Full name</label>
            <div className="bk-input-wrap">
              <span className="bk-input-icon"><UserIcon /></span>
              <input
                type="text"
                className="bk-input"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="bk-field" style={{ padding: 0, marginBottom: 0 }}>
            <label className="bk-label">Phone</label>
            <div className="bk-input-wrap">
              <span className="bk-input-icon"><PhoneIcon /></span>
              <input
                type="tel"
                className="bk-input"
                placeholder="+977 98XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ── Date & Duration ── */}
        <div className="bk-grid-2" style={{ padding: '12px 24px 0', marginBottom: 0 }}>
          <div className="bk-field" style={{ padding: 0, marginBottom: 0 }}>
            <label className="bk-label">Date</label>
            <div className="bk-input-wrap">
              <span className="bk-input-icon"><CalendarIcon /></span>
              <input
                type="date"
                className="bk-input"
                value={date}
                min={minDate}
                max={maxDate}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="bk-field" style={{ padding: 0, marginBottom: 0 }}>
            <label className="bk-label">Duration</label>
            <div className="bk-input-wrap">
              <select
                className="bk-input bk-select"
                style={{ paddingLeft: 12 }}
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

        {/* ── Slot Picker ── */}
        <div className="bk-field" style={{ padding: '16px 24px 0' }}>
          <label className="bk-label bk-label-lg">Pick a time slot</label>

          {slotsLoading ? (
            <div className="bk-loading-slots">
              <div className="spinner-dark" />
            </div>
          ) : eventBlock?.blockType === 'full_day' ? (
            <EventTakeoverCard event={eventBlock} />
          ) : (
            <>
              {eventBlock?.blockType === 'time_range' && (
                <div className="bk-event-strip">
                  <span className="bk-event-strip-icon">
                    <EventIcon />
                  </span>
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
                  <span className="bk-dot bk-dot-available" />Available
                </span>
                <span className="bk-legend-item">
                  <span className="bk-dot bk-dot-booked" />Booked
                </span>
                {date === new Date().toISOString().split('T')[0] && (
                  <span className="bk-legend-item">
                    <span className="bk-dot bk-dot-past" />Past
                  </span>
                )}
                <span className="bk-legend-item">
                  <span className="bk-dot bk-dot-closed" />Closed
                </span>
                {eventBlock && (
                  <span className="bk-legend-item">
                    <span className="bk-dot bk-dot-event" />Event
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* ── Payment ── */}
        {selectedSlot && !useFreeGame && (
          <>
            <div className="bk-divider" style={{ margin: '16px 24px' }} />

            <div className="bk-field" style={{ padding: '0 24px' }}>
              <label className="bk-label bk-label-lg">Payment method</label>
              <PaymentMethodSelector
                value={paymentMethod}
                onChange={setPaymentMethod}
              />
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
                  Remaining Rs {(total - advanceAmount).toLocaleString()} paid at venue
                </span>
              </div>
            )}
          </>
        )}

        {/* ── Summary ── */}
        <div style={{ padding: '16px 24px 0' }}>
          <div className="bk-summary" style={{ margin: 0 }}>
            <SummaryRow label="Activity"  value="Futsal"                              />
            <SummaryRow label="Date"      value={fmtDate(date)}                        />
            <SummaryRow label="Time slot" value={selectedSlot?.startTime ?? '—'}      />
            <SummaryRow label="Duration"  value={`${duration} hr`}                    />
            {useFreeGame && <SummaryRow label="Free game" value="✓ Applied"           />}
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
          disabled={loading || !selectedSlot}
        >
          <CalendarIcon />
          {loading
            ? 'Booking…'
            : useFreeGame
            ? 'Confirm free game'
            : 'Confirm booking'
          }
        </button>

      </form>
    </>
  )
}

// ─── Mode Toggle ──────────────────────────────────────────────────────────────

const ModeToggle = ({ mode, setMode }) => (
  <div className="bk-mode-toggle">
    <button
      type="button"
      className={`bk-mode-btn${mode === 'single' ? ' is-active' : ''}`}
      onClick={() => setMode('single')}
    >
      <div className="bk-mode-icon"><CalendarIcon /></div>
      <div>
        <strong>Single Session</strong>
        <span>One-time booking</span>
      </div>
    </button>
    <button
      type="button"
      className={`bk-mode-btn${mode === 'recurring' ? ' is-active' : ''}`}
      onClick={() => setMode('recurring')}
    >
      <div className="bk-mode-icon"><RepeatIcon /></div>
      <div>
        <strong>Recurring</strong>
        <span>Weekly slot · save 10%</span>
      </div>
    </button>
  </div>
)

// ─── Summary Row ─────────────────────────────────────────────────────────────

const EventTakeoverCard = ({ event }) => (
  <div className="bk-event-takeover">
    {event.posterImage && (
      <div className="bk-event-takeover-poster">
        <img src={event.posterImage} alt={event.name} />
      </div>
    )}
    <div className="bk-event-takeover-body">
      <div className="bk-event-takeover-badge">ALL DAY EVENT</div>
      <h3 className="bk-event-takeover-title">{event.name}</h3>
      {event.description && (
        <p className="bk-event-takeover-desc">{event.description}</p>
      )}
      <div className="bk-event-takeover-meta">
        <div className="bk-event-takeover-row">
          <span>Date</span>
          <strong>
            {event.startDate === event.endDate
              ? fmtDate(event.startDate)
              : `${fmtDate(event.startDate)} – ${fmtDate(event.endDate)}`
            }
          </strong>
        </div>
        {event.organizer && (
          <div className="bk-event-takeover-row">
            <span>Organizer</span>
            <strong>{event.organizer}</strong>
          </div>
        )}
        {event.contactPhone && (
          <div className="bk-event-takeover-row">
            <span>Contact</span>
            <strong>{event.contactPhone}</strong>
          </div>
        )}
        {event.registrationFee > 0 && (
          <div className="bk-event-takeover-row">
            <span>Entry Fee</span>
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
          Register for Event →
        </a>
      )}
      <div className="bk-event-takeover-note">
        <strong>Facility reserved all day for this event.</strong>
        <span>Choose a different date to book your own session.</span>
      </div>
    </div>
  </div>
)

export default FutsalBookingForm