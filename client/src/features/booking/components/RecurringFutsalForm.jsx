import { useState, useEffect } from 'react'
import { useNavigate }         from 'react-router-dom'
import toast                   from 'react-hot-toast'
import { createBookingApi, previewRecurringApi } from '../services/booking.api'
import { showApiError }        from '../../../utils/showApiError'
import RecurringPreviewModal   from './RecurringPreviewModal'
import { ClockIcon, CalendarIcon, RepeatIcon } from './BookingIcons'
import '../booking.forms.css'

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
  { months: 1,  label: '1 Month',  days: 30  },
  { months: 3,  label: '3 Months', days: 90  },
  { months: 6,  label: '6 Months', days: 180 },
  { months: 12, label: '1 Year',   days: 365 },
]

const MIN_ADVANCE = 500

const estimateSlotsClient = (startDate, endDate, daysOfWeek) => {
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

  const computeEndTime = (startTime, durationMinutes = 60) => {
  if (!startTime) return ''
  const [h, m] = startTime.split(':').map(Number)
  const total  = h * 60 + m + durationMinutes
  const eh     = String(Math.floor(total / 60) % 24).padStart(2, '0')
  const em     = String(total % 60).padStart(2, '0')
  return `${eh}:${em}`
}

const SummaryRow = ({ label, value }) => (
  <div className="bk-summary-row">
    <span className="bk-summary-label">{label}</span>
    <span className="bk-summary-value">{value}</span>
  </div>
)

const RecurringFutsalForm = ({ facilities, facility: singleFacility, onBack }) => {
  const navigate = useNavigate()

  // Support both APIs: array of facilities OR single facility
  const facilityList = facilities ?? (singleFacility ? [singleFacility] : [])

  const [selectedFacilityId, setSelectedFacilityId] = useState(facilityList[0]?._id ?? null)
  const facility = facilityList.find((f) => f._id === selectedFacilityId) ?? facilityList[0]

  const [selectedSideId, setSelectedSideId] = useState(() => {
    if (!facility?.sides?.length) return null
    if (facility.sides.length === 1) return facility.sides[0]._id
    return null
  })

  const [daysOfWeek,     setDaysOfWeek]     = useState(['MON','THU','SAT'])
  const [startTime,      setStartTime]      = useState('19:00')
  const [startDate,      setStartDate]      = useState(new Date().toISOString().split('T')[0])
  const [durationMonths, setDurationMonths] = useState(3)
  const [paymentMethod,  setPaymentMethod]  = useState('cash')
  const [advanceAmount,  setAdvanceAmount]  = useState(MIN_ADVANCE)

  const [previewing, setPreviewing] = useState(false)
  const [preview,    setPreview]    = useState(null)
  const [creating,   setCreating]   = useState(false)

  const durConfig = DURATION_OPTIONS.find((d) => d.months === durationMonths)
  const endDate   = new Date(
    new Date(startDate).getTime() + durConfig.days * 86400000
  ).toISOString().split('T')[0]

  const clientEstimate = estimateSlotsClient(startDate, endDate, daysOfWeek)

  // Reset side when facility changes
  useEffect(() => {
    if (!facility?.sides?.length) {
      setSelectedSideId(null)
    } else if (facility.sides.length === 1) {
      setSelectedSideId(facility.sides[0]._id)
    } else {
      setSelectedSideId(null)
    }
  }, [selectedFacilityId, facility])

  const toggleDay = (day) =>
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    )

  // Step 1: Client validates → server preview
  const handlePreview = async (e) => {
    e.preventDefault()

    if (!facility) return toast.error('Select a court')
    if (!daysOfWeek.length) return toast.error('Pick at least one day')
    if (facility.sides?.length > 0 && !selectedSideId) {
      return toast.error('Please choose a side')
    }
    if (paymentMethod === 'cash' && advanceAmount < MIN_ADVANCE) {
      return toast.error(`Minimum advance is Rs ${MIN_ADVANCE}`)
    }

    setPreviewing(true)
    try {
      const res = await previewRecurringApi({
        facilityId: facility._id,
        startDate,
        endDate,
        startTime,
        daysOfWeek,
        sideId: selectedSideId ?? undefined,
      })
      const data = res.data?.data
      if (!data || data.totalEligible === 0) {
        toast.error('No eligible sessions found. Try different days or dates.')
        setPreviewing(false)
        return
      }
      setPreview(data)
    } catch (err) {
      showApiError(err, 'Preview failed')
    } finally {
      setPreviewing(false)
    }
  }

  // Step 2: User confirmed in modal → actually create
  const handleConfirmCreate = async () => {
    setCreating(true)
    try {
      const res = await createBookingApi({
        facilityId  : facility._id,
        bookingType : 'futsal_recurring',
        date        : startDate,
        endDate,
        startTime,
        daysOfWeek,
        paymentMethod,
        advancePaid : paymentMethod === 'cash' ? advanceAmount : 0,
        sideId      : selectedSideId ?? undefined,
      })

      const booking     = res.data?.data?.booking
      const finalAmount = res.data?.data?.amount ?? preview.finalAmount

      setPreview(null)

      toast.success(`Recurring booking created! ${preview.totalEligible} sessions scheduled.`)
return navigate('/member/bookings')
      
    } catch (err) {
      showApiError(err, 'Recurring booking failed')
    } finally {
      setCreating(false)
    }
  }

  const selectedSide = facility?.sides?.find((s) => s._id === selectedSideId)

  return (
    <>
      <form onSubmit={handlePreview} className="bk-card">

        <div className="bk-card-head">
          <div>
            <div className="bk-card-title-row">
              <span className="bk-accent" />
              <h2 className="bk-card-title">Recurring Court Booking</h2>
            </div>
            <p className="bk-card-subtitle">
              Lock in your weekly slot · save 10%
            </p>
          </div>
          <button type="button" className="bk-back-btn" onClick={onBack}>
            ← Back
          </button>
        </div>

        <div className="bk-divider" />

        {/* Court picker */}
        {facilityList.length > 1 && (
          <div style={{ padding: '20px 24px 0' }}>
            <label className="bk-label bk-label-lg">Choose court</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: 8, marginTop: 8,
            }}>
              {facilityList.map((f) => {
                const isSelected = f._id === selectedFacilityId
                return (
                  <button
                    key={f._id}
                    type="button"
                    onClick={() => setSelectedFacilityId(f._id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: isSelected ? '2px solid #0a0a0a' : '1.5px solid #e8e8e8',
                      background: isSelected ? '#0a0a0a' : '#fff',
                      color: isSelected ? '#fff' : '#0a0a0a',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontWeight: 600,
                      fontSize: 13,
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{f.name}</div>
                    {f.sport && (
                      <div style={{ fontSize: 11, marginTop: 2, opacity: 0.75 }}>
                        {f.sport}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Side picker */}
        {facility?.sides?.length > 0 && (
          <div style={{ padding: '16px 24px 0' }}>
            <label className="bk-label bk-label-lg">
              Choose side
              {facility.sides.length > 1 && (
                <span style={{ color: '#dc2626', marginLeft: 4 }}>*</span>
              )}
            </label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
              gap: 8, marginTop: 8,
            }}>
              {facility.sides.map((side) => {
                const isSelected = side._id === selectedSideId
                return (
                  <button
                    key={side._id}
                    type="button"
                    onClick={() => setSelectedSideId(side._id)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 10,
                      border: isSelected ? '2px solid #16a34a' : '1.5px solid #e8e8e8',
                      background: isSelected ? '#16a34a10' : '#fff',
                      color: isSelected ? '#16a34a' : '#0a0a0a',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      fontWeight: 600,
                      fontSize: 13,
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{side.label}</div>
                    <div style={{ fontSize: 11, marginTop: 2, opacity: 0.75 }}>
                      {side.tierPrices?.length > 0
                        ? `${side.tierPrices.length} tier${side.tierPrices.length > 1 ? 's' : ''}`
                        : `Rs ${side.price ?? '—'} / hr`}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Days */}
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

        {/* Time slot with computed end time */}
<div className="bk-field" style={{ padding: '0 24px', marginBottom: 0 }}>
  <label className="bk-label">Time slot</label>
  <div style={{
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    gap: 10,
    alignItems: 'center',
  }}>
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
    <span style={{
      color: '#737373',
      fontSize: 13,
      fontWeight: 600,
      padding: '0 4px',
    }}>→</span>
    <div className="bk-input-wrap">
      <span className="bk-input-icon"><ClockIcon /></span>
      <input
        type="time"
        className="bk-input"
        value={computeEndTime(startTime)}
        readOnly
        disabled
        style={{ background: '#fafafa', cursor: 'not-allowed' }}
      />
    </div>
  </div>
  <span className="bk-hint" style={{ marginTop: 6, display: 'block' }}>
    1 hour session · end time is set automatically
  </span>
</div>

{/* Start Date on its own row */}
<div className="bk-field" style={{ padding: '12px 24px 0', marginBottom: 0 }}>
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

        {/* Duration */}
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
                {durationMonths === opt.months && (
                  <span className="bk-tile-check">✓</span>
                )}
              </button>
            ))}
          </div>
          <span className="bk-hint">
            Ends {fmtDate(endDate)} · ~{clientEstimate} sessions
          </span>
        </div>

        <div className="bk-divider" style={{ margin: '16px 24px' }} />

       {/* Payment — Cash only for recurring */}
<div className="bk-field" style={{ padding: '0 24px' }}>
  <label className="bk-label bk-label-lg">Payment method</label>
  <div style={{
    padding: '14px 16px',
    background: '#fafafa',
    border: '1.5px solid #e5e5e5',
    borderRadius: 10,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  }}>
    <div style={{
      width: 40, height: 40,
      background: '#0a0a0a',
      borderRadius: 8,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', fontSize: 18, fontWeight: 700,
    }}>Rs</div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#0a0a0a' }}>
        Cash Payment
      </div>
      <div style={{ fontSize: 12, color: '#737373', marginTop: 2 }}>
        Recurring bookings are cash-only. Pay Rs {MIN_ADVANCE} advance, rest per session at venue.
      </div>
    </div>
  </div>
</div>

<div className="bk-field" style={{ padding: '0 24px' }}>
  <label className="bk-label">
    Advance amount
    <span style={{ fontWeight: 400, color: 'var(--bf-text-4)', marginLeft: 6, fontSize: 11 }}>
      minimum Rs {MIN_ADVANCE}
    </span>
  </label>
  <input
    type="number"
    className="bk-input"
    style={{ paddingLeft: 12 }}
    value={advanceAmount}
    onChange={(e) => setAdvanceAmount(Number(e.target.value))}
    min={MIN_ADVANCE}
  />
  <span className="bk-hint">
    Remaining balance paid per session at venue
  </span>
</div>

        {/* Summary — estimate only */}
        <div style={{ padding: '16px 24px 0' }}>
          <div className="bk-summary" style={{ margin: 0 }}>
            <SummaryRow label="Court" value={facility?.name ?? '—'} />
            {facility?.sport && <SummaryRow label="Sport" value={facility.sport} />}
            {selectedSide && <SummaryRow label="Side" value={selectedSide.label} />}
            <SummaryRow label="Days" value={daysOfWeek.join(', ') || '—'} />
            <SummaryRow label="Time" value={startTime} />
            <SummaryRow label="From" value={fmtDate(startDate)} />
            <SummaryRow label="To" value={fmtDate(endDate)} />
            <SummaryRow label="Estimated sessions" value={`~${clientEstimate}`} />
            <div style={{
              marginTop: 8,
              padding: '10px 12px',
              background: '#f0f9ff',
              border: '1px solid #7dd3fc',
              borderRadius: 8,
              fontSize: 12,
              color: '#075985',
              fontWeight: 500,
            }}>
              Click "Preview" to see exact sessions and price
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="bk-confirm-btn"
          style={{ margin: '16px 24px 24px' }}
          disabled={previewing || !daysOfWeek.length || clientEstimate === 0}
        >
          <RepeatIcon />
          {previewing ? 'Loading preview…' : 'Preview & Confirm'}
        </button>
      </form>

      {/* Preview modal */}
      {preview && (
        <RecurringPreviewModal
          preview={preview}
          paymentMethod={paymentMethod}
          advance={paymentMethod === 'cash' ? advanceAmount : preview.finalAmount}
          onClose={() => setPreview(null)}
          onConfirm={handleConfirmCreate}
          loading={creating}
        />
      )}
    </>
  )
}

export default RecurringFutsalForm