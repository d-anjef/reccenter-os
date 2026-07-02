import { useState, useEffect } from 'react'
import { getWaitlistCountApi } from '../services/booking.api'
import toast from 'react-hot-toast'
import { joinWaitlistApi } from '../services/booking.api'
import '../booking.forms.css'

const SLOT_STATUS = {
  selected  : { cls: 'bk-slot-selected',  label: 'Selected'  },
  past      : { cls: 'bk-slot-past',      label: 'Past'      },
  event     : { cls: 'bk-slot-event',     label: 'Event'     },
  booked    : { cls: 'bk-slot-booked',    label: 'Booked'    },
  held      : { cls: 'bk-slot-held',      label: 'Held'      },
  tentative : { cls: 'bk-slot-tentative', label: 'Held'      },
  closed    : { cls: 'bk-slot-closed',    label: 'Closed'    },
  open      : { cls: 'bk-slot-open',      label: 'Available' },
}

const getSlotStatus = (slot, selectedSlot) => {
  if (selectedSlot?.startTime === slot.startTime) return 'selected'
  if (!slot.available) {
    if (slot.reason === 'past')      return 'past'
    if (slot.reason === 'event')     return 'event'
    if (slot.reason === 'booked')    return 'booked'
    if (slot.reason === 'held')      return 'held'
    if (slot.reason === 'tentative') return 'tentative'
    if (slot.reason === 'closed')    return 'closed'
    return 'closed'
  }
  return 'open'
}

const formatTime = (time24) => {
  if (!time24) return ''
  const [hourStr, minStr] = time24.split(':')
  const hour    = parseInt(hourStr, 10)
  const min     = minStr || '00'
  const period  = hour >= 12 ? 'PM' : 'AM'
  const hour12  = hour % 12 || 12
  return min === '00' ? `${hour12} ${period}` : `${hour12}:${min} ${period}`
}

const formatTimeRange = (startTime, endTime) => {
  if (!startTime) return '—'
  if (!endTime)   return formatTime(startTime)

  const start = formatTime(startTime)
  const end   = formatTime(endTime)

  const [startH] = startTime.split(':').map(Number)
  const [endH]   = endTime.split(':').map(Number)
  const startPeriod = startH >= 12 ? 'PM' : 'AM'
  const endPeriod   = endH >= 12 ? 'PM' : 'AM'

  if (startPeriod === endPeriod) {
    const startNoPeriod = start.replace(/\s(AM|PM)$/, '')
    return `${startNoPeriod} – ${end}`
  }

  return `${start} – ${end}`
}

const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
)

const SlotPicker = ({ slots, selectedSlot, onSelectSlot, facilityId, date }) => {
  const [joiningId, setJoiningId]           = useState(null)
  const [joinedTimes, setJoinedTimes]       = useState(new Set())
  const [waitlistCounts, setWaitlistCounts] = useState({})

  useEffect(() => {
    if (!facilityId || !date || !slots?.length) return

    const bookedSlots = slots.filter((s) => s.reason === 'booked')
    if (!bookedSlots.length) return

    Promise.all(
      bookedSlots.map((s) =>
        getWaitlistCountApi(facilityId, date, s.startTime)
          .then((res) => ({ startTime: s.startTime, count: res.data?.data?.count ?? 0 }))
          .catch(() => ({ startTime: s.startTime, count: 0 }))
      )
    ).then((results) => {
      const map = {}
      results.forEach((r) => { map[r.startTime] = r.count })
      setWaitlistCounts(map)
    })
  }, [facilityId, date, slots?.length])

  const handleJoinWaitlist = async (slot, e) => {
    e.stopPropagation()

    if (!facilityId || !date) {
      toast.error('Select a facility and date first')
      return
    }

    setJoiningId(slot.startTime)
    try {
      await joinWaitlistApi({
        facilityId,
        date,
        startTime: slot.startTime,
        endTime  : slot.endTime,
      })
      setJoinedTimes((prev) => new Set(prev).add(slot.startTime))
      const newCount = (waitlistCounts[slot.startTime] ?? 0) + 1
      setWaitlistCounts((prev) => ({
        ...prev,
        [slot.startTime]: newCount,
      }))
      toast.success(`You're #${newCount} on the waitlist!`)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Could not join waitlist')
    } finally {
      setJoiningId(null)
    }
  }

  if (!slots || slots.length === 0) {
    return (
      <div className="bk-slots-empty">
        <div className="bk-slots-empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="17" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        </div>
        <p className="bk-slots-empty-text">
          No slots available for this date
        </p>
        <p className="bk-slots-empty-hint">
          Try selecting a different date
        </p>
      </div>
    )
  }

  const groups = {
    Morning  : slots.filter((s) => {
      const h = parseInt(s.startTime)
      return h >= 6 && h < 12
    }),
    Afternoon: slots.filter((s) => {
      const h = parseInt(s.startTime)
      return h >= 12 && h < 17
    }),
    Evening  : slots.filter((s) => {
      const h = parseInt(s.startTime)
      return h >= 17
    }),
  }

  const hasGroups = Object.values(groups).some((g) => g.length > 0)

  const renderSlot = (slot, idx) => {
    const status         = getSlotStatus(slot, selectedSlot)
    const { cls, label } = SLOT_STATUS[status]
    const isClickable    = slot.available
    const isBooked       = ['booked', 'held', 'tentative'].includes(status)
    const isJoined       = joinedTimes.has(slot.startTime)
    const isJoining      = joiningId === slot.startTime

    const timeRange = formatTimeRange(slot.startTime, slot.endTime)

    return (
      <div key={idx} className="bk-slot-wrap" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <button
          type="button"
          className={`bk-slot ${cls}`}
          onClick={() => {
            if (!isClickable) return
            if (status === 'selected') {
              onSelectSlot(null)
            } else {
              onSelectSlot(slot)
            }
          }}
          disabled={!isClickable}
          title={!isClickable ? label : `Book ${timeRange}`}
        >
          <span className="bk-slot-time">{timeRange}</span>
          {status === 'open' && (
            <span className="bk-slot-price">
              {slot.price > 0 ? `Rs ${slot.price}` : 'Select side'}
            </span>
          )}
          <span className="bk-slot-label">{label}</span>
        </button>

        {isBooked && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {(waitlistCounts[slot.startTime] ?? 0) > 0 && !isJoined && (
              <div style={{
                fontSize   : 10,
                textAlign  : 'center',
                color      : '#737373',
                fontWeight : 500,
              }}>
                {waitlistCounts[slot.startTime]} waiting
              </div>
            )}
            <button
              type="button"
              onClick={(e) => handleJoinWaitlist(slot, e)}
              disabled={isJoining || isJoined}
              style={{
                display       : 'flex',
                alignItems    : 'center',
                justifyContent: 'center',
                gap           : 4,
                padding       : '6px 8px',
                background    : isJoined ? '#dcfce7' : '#fff',
                color         : isJoined ? '#15803d' : '#0a0a0a',
                border        : `1px solid ${isJoined ? '#86efac' : '#d4d4d4'}`,
                borderRadius  : 6,
                fontSize      : 11,
                fontWeight    : 600,
                cursor        : (isJoining || isJoined) ? 'not-allowed' : 'pointer',
                transition    : 'all 150ms',
                opacity       : isJoining ? 0.6 : 1,
                fontFamily    : 'inherit',
              }}
            >
              {isJoining ? (
                'Adding…'
              ) : isJoined ? (
                <>✓ On waitlist</>
              ) : (
                <><ClockIcon /> Join Waitlist</>
              )}
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bk-slot-picker">
      {hasGroups ? (
        Object.entries(groups).map(([period, periodSlots]) => {
          if (periodSlots.length === 0) return null
          return (
            <div key={period} className="bk-slot-group">
              <div className="bk-slot-group-label">{period}</div>
              <div className="bk-slot-grid">
                {periodSlots.map((slot, idx) => renderSlot(slot, idx))}
              </div>
            </div>
          )
        })
      ) : (
        <div className="bk-slot-grid">
          {slots.map((slot, idx) => renderSlot(slot, idx))}
        </div>
      )}
    </div>
  )
}

export default SlotPicker