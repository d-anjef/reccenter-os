import { useState, useEffect } from 'react'
import toast              from 'react-hot-toast'
import DashboardShell     from '../../../components/layout/DashboardShell'
import axiosInstance      from '../../../services/axiosInstance'
import {
  TicketIcon, UserIcon, PhoneIcon,
  getFacilityIcon, CheckCircleIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`
const todayStr = () => new Date().toISOString().split('T')[0]

// ─── Helpers ─────────────────────────────────────────────────

const calcEndTime = (startTime, durationMins = 60) => {
  const [h, m] = startTime.split(':').map(Number)
  const total  = h * 60 + m + durationMins
  const eh     = String(Math.floor(total / 60) % 24).padStart(2, '0')
  const em     = String(total % 60).padStart(2, '0')
  return `${eh}:${em}`
}

// ─── Main Component ──────────────────────────────────────────

const WalkInBooking = () => {
  const [facilities, setFacilities] = useState([])
  const [loading,    setLoading]    = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Slot picker state (futsal only)
  const [slots,         setSlots]         = useState([])
  const [slotsLoading,  setSlotsLoading]  = useState(false)
  const [selectedSlot,  setSelectedSlot]  = useState(null)

  const [form, setForm] = useState({
    name      : '',
    phone     : '',
    facilityId: '',
    date      : todayStr(),
    numTickets: 1,
  })

  // ── Load facilities ──
  useEffect(() => {
    axiosInstance.get('/facilities')
      .then((res) => {
        const data = res.data?.data
        const list = Array.isArray(data) ? data : data?.facilities ?? []
        setFacilities(list)
        if (list.length > 0) {
          setForm((f) => ({ ...f, facilityId: list[0]._id }))
        }
      })
      .catch(() => setFacilities([]))
      .finally(() => setLoading(false))
  }, [])

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const selectedFacility = facilities.find((f) => f._id === form.facilityId)
  const isFutsal         = selectedFacility?.type === 'futsal'

  // ── Pricing ──
  const pricePerTicket = selectedSlot?.price
    ?? selectedFacility?.dayPassPrice
    ?? selectedFacility?.ticketPricing?.[0]?.price
    ?? selectedFacility?.pricingTiers?.[0]?.price
    ?? 0

  const total = isFutsal
    ? pricePerTicket                    // futsal = one slot, not per person
    : pricePerTicket * form.numTickets  // others = per person

  // ── Fetch slots when futsal facility + date changes ──
  useEffect(() => {
    if (!isFutsal || !form.facilityId || !form.date) {
      setSlots([])
      setSelectedSlot(null)
      return
    }

    setSlotsLoading(true)
    setSelectedSlot(null)
    axiosInstance
      .get('/bookings/available-slots', {
        params: { facilityId: form.facilityId, date: form.date },
      })
      .then((res) => {
        const data = res.data?.data ?? {}
        setSlots(data.slots ?? [])
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false))
  }, [isFutsal, form.facilityId, form.date])

  // ── Reset selected slot when facility changes ──
  useEffect(() => {
    setSelectedSlot(null)
  }, [form.facilityId])

  // ── Submit ──
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validation
    if (!form.name.trim())   return toast.error('Name is required')
    if (!form.phone.trim())  return toast.error('Phone is required')
    if (!form.facilityId)    return toast.error('Select a facility')
    if (isFutsal && !selectedSlot) return toast.error('Pick an available slot')
    if (!isFutsal && form.numTickets < 1) return toast.error('At least 1 ticket')

    // Build payload for backend
    let startTime, endTime
    if (isFutsal) {
      startTime = selectedSlot.startTime
      endTime   = selectedSlot.endTime
    } else {
      // Day pass / ticket: use operating hours full day
      // Simple default: 06:00 → 22:00 (backend doesn't enforce strict times for daypass walkins)
      startTime = '06:00'
      endTime   = '22:00'
    }

    setSubmitting(true)
    try {
      await axiosInstance.post('/walkins', {
        name         : form.name.trim(),
        phone        : form.phone.trim(),
        facilityId   : form.facilityId,
        date         : form.date,
        startTime,
        endTime,
        paymentMethod: 'cash',
        amountPaid   : total,
      })

      toast.success(`Walk-in booked! ${fmtMoney(total)} collected`)

      // Reset form
      setForm({
        name      : '',
        phone     : '',
        facilityId: facilities[0]?._id ?? '',
        date      : todayStr(),
        numTickets: 1,
      })
      setSelectedSlot(null)
    } catch (err) {
      const msg = err.response?.data?.message
              ?? err.response?.data?.errors?.[0]?.message
              ?? 'Walk-in failed'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Walk-in Booking</h1>
              <p className="st-subtitle">
                Quick booking for drop-in customers paying cash
              </p>
            </div>
          </div>

          <div className="st-walkin-wrap">
            <form onSubmit={handleSubmit} className="st-walkin-card">

              {/* ── Header ── */}
              <div className="st-walkin-header">
                <h2>Customer Details</h2>
                <p>Enter the walk-in customer's basic info</p>
              </div>

              {/* ── Body ── */}
              <div className="st-walkin-body">

                {/* Name + Phone */}
                <div className="st-walkin-grid-2">
                  <div className="st-walkin-field">
                    <label className="st-walkin-label">
                      <UserIcon />
                      <span>Customer Name *</span>
                    </label>
                    <input
                      type="text"
                      className="st-walkin-input"
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="John Doe"
                      required
                      autoFocus
                    />
                  </div>

                  <div className="st-walkin-field">
                    <label className="st-walkin-label">
                      <PhoneIcon />
                      <span>Phone *</span>
                    </label>
                    <input
                      type="tel"
                      className="st-walkin-input"
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      placeholder="9812345678"
                      required
                    />
                  </div>
                </div>

                {/* Facility picker */}
                <div className="st-walkin-field">
                  <label className="st-walkin-label">
                    <span>Select Facility *</span>
                  </label>

                  {loading ? (
                    <div className="st-checkin-facility-grid">
                      {[0,1,2].map((i) => (
                        <div
                          key={i}
                          className="st-skeleton-row"
                          style={{ height: 80, borderRadius: 12 }}
                        />
                      ))}
                    </div>
                  ) : facilities.length === 0 ? (
                    <div className="st-modal-error">
                      <p>No facilities available. Contact the owner.</p>
                    </div>
                  ) : (
                    <div className="st-checkin-facility-grid">
                      {facilities.map((f) => {
                        const Icon       = getFacilityIcon(f.type)
                        const isSelected = form.facilityId === f._id
                        return (
                          <button
                            key={f._id}
                            type="button"
                            className={`st-checkin-facility${isSelected ? ' is-selected' : ''}`}
                            onClick={() => set('facilityId', f._id)}
                          >
                            <div className="st-checkin-facility-icon">
                              <Icon />
                            </div>
                            <span className="st-checkin-facility-name">
                              {f.name}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Date — always shown */}
                <div className="st-walkin-field">
                  <label className="st-walkin-label">
                    <span>Date *</span>
                  </label>
                  <input
                    type="date"
                    className="st-walkin-input"
                    value={form.date}
                    min={todayStr()}
                    onChange={(e) => set('date', e.target.value)}
                    required
                  />
                </div>

                {/* ⭐ FUTSAL SLOT PICKER */}
                {isFutsal && (
                  <div className="st-walkin-field">
                    <label className="st-walkin-label">
                      <span>Available Slots *</span>
                    </label>

                    {slotsLoading ? (
                      <div className="st-skeleton-row" style={{ height: 60, borderRadius: 12 }} />
                    ) : slots.length === 0 ? (
                      <div className="st-modal-error">
                        <p>No slots available for this date. Try another date.</p>
                      </div>
                    ) : (
                      <div
                        style={{
                          display              : 'grid',
                          gridTemplateColumns  : 'repeat(auto-fill, minmax(120px, 1fr))',
                          gap                  : 8,
                        }}
                      >
                        {slots.map((slot) => {
                          const isSelected = selectedSlot?.startTime === slot.startTime
                          const disabled   = !slot.available
                          return (
                            <button
                              key={slot.startTime}
                              type="button"
                              disabled={disabled}
                              onClick={() => setSelectedSlot(slot)}
                              style={{
                                padding        : '12px 10px',
                                borderRadius   : 10,
                                border         : isSelected
                                  ? '2px solid #22c55e'
                                  : '1px solid var(--st-border)',
                                background     : disabled
                                  ? '#1e293b'
                                  : isSelected ? '#16a34a18' : '#fff',
                                color          : disabled
                                  ? '#64748b'
                                  : isSelected ? '#16a34a' : '#0a0a0a',
                                fontWeight     : 600,
                                fontSize       : 13,
                                cursor         : disabled ? 'not-allowed' : 'pointer',
                                textAlign      : 'center',
                                opacity        : disabled ? 0.5 : 1,
                                transition     : 'all .15s',
                              }}
                              title={disabled ? `${slot.reason}` : `Rs ${slot.price}`}
                            >
                              <div>{slot.startTime}</div>
                              <div style={{ fontSize: 11, marginTop: 2, opacity: 0.8 }}>
                                {disabled
                                  ? (slot.reason === 'booked' ? 'Booked'
                                    : slot.reason === 'past'   ? 'Past'
                                    : slot.reason === 'event'  ? 'Event'
                                    : 'Closed')
                                  : `Rs ${slot.price}`
                                }
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Number of tickets — only for non-futsal */}
                {!isFutsal && (
                  <div className="st-walkin-field">
                    <label className="st-walkin-label">
                      <TicketIcon />
                      <span>Number of People</span>
                    </label>
                    <div className="st-counter">
                      <button
                        type="button"
                        className="st-counter-btn"
                        onClick={() => set('numTickets', Math.max(1, form.numTickets - 1))}
                        disabled={form.numTickets <= 1}
                      >
                        −
                      </button>
                      <span className="st-counter-value">{form.numTickets}</span>
                      <button
                        type="button"
                        className="st-counter-btn"
                        onClick={() => set('numTickets', form.numTickets + 1)}
                      >
                        +
                      </button>
                      <span className="st-counter-hint">
                        × {fmtMoney(pricePerTicket)} each
                      </span>
                    </div>
                  </div>
                )}

                {/* Summary */}
                <div className="st-walkin-summary">
                  <div className="st-walkin-summary-row">
                    <span>Facility</span>
                    <strong>{selectedFacility?.name ?? '—'}</strong>
                  </div>
                  <div className="st-walkin-summary-row">
                    <span>Date</span>
                    <strong>{form.date}</strong>
                  </div>
                  {isFutsal ? (
                    <div className="st-walkin-summary-row">
                      <span>Slot</span>
                      <strong>{selectedSlot ? `${selectedSlot.startTime} – ${selectedSlot.endTime}` : '—'}</strong>
                    </div>
                  ) : (
                    <>
                      <div className="st-walkin-summary-row">
                        <span>Per ticket</span>
                        <strong>{fmtMoney(pricePerTicket)}</strong>
                      </div>
                      <div className="st-walkin-summary-row">
                        <span>Quantity</span>
                        <strong>{form.numTickets} ticket{form.numTickets > 1 ? 's' : ''}</strong>
                      </div>
                    </>
                  )}
                  <div className="st-walkin-total">
                    <span>Total to collect (cash)</span>
                    <strong>{fmtMoney(total)}</strong>
                  </div>
                </div>

              </div>

              {/* ── Footer ── */}
              <div className="st-walkin-footer">
                <button
                  type="submit"
                  className="st-btn st-btn-success"
                  disabled={
                    submitting
                    || !form.name.trim()
                    || !form.phone.trim()
                    || total === 0
                    || (isFutsal && !selectedSlot)
                  }
                  style={{ minWidth: 220, height: 42 }}
                >
                  <CheckCircleIcon />
                  {submitting
                    ? 'Processing…'
                    : `Confirm & Collect ${fmtMoney(total)}`
                  }
                </button>
              </div>

            </form>
          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default WalkInBooking