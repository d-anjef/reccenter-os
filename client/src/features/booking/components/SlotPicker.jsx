import '../booking.forms.css'

// ─── Status Config ────────────────────────────────────────────────────────────

const SLOT_STATUS = {
  selected : { cls: 'bk-slot-selected', label: 'Selected'  },
  past     : { cls: 'bk-slot-past',     label: 'Past'      },
  event    : { cls: 'bk-slot-event',    label: 'Event'     },
  booked   : { cls: 'bk-slot-booked',   label: 'Booked'    },
  closed   : { cls: 'bk-slot-closed',   label: 'Closed'    },
  open     : { cls: 'bk-slot-open',     label: 'Available' },
}

const getSlotStatus = (slot, selectedSlot) => {
  if (selectedSlot?.startTime === slot.startTime) return 'selected'
  if (!slot.available) {
    if (slot.reason === 'past')   return 'past'
    if (slot.reason === 'event')  return 'event'
    if (slot.reason === 'booked') return 'booked'
    if (slot.reason === 'closed') return 'closed'
    return 'closed'
  }
  return 'open'
}

// ─── Main Component ───────────────────────────────────────────────────────────

const SlotPicker = ({ slots, selectedSlot, onSelectSlot }) => {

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

  // Group slots into AM / PM / Evening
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

  return (
    <div className="bk-slot-picker">
      {hasGroups ? (
        Object.entries(groups).map(([period, periodSlots]) => {
          if (periodSlots.length === 0) return null
          return (
            <div key={period} className="bk-slot-group">
              <div className="bk-slot-group-label">{period}</div>
              <div className="bk-slot-grid">
                {periodSlots.map((slot, idx) => {
                  const status    = getSlotStatus(slot, selectedSlot)
                  const { cls, label } = SLOT_STATUS[status]
                  const isClickable   = slot.available

                  return (
                    <button
                      key={idx}
                      type="button"
                      className={`bk-slot ${cls}`}
                      onClick={() => isClickable && onSelectSlot(slot)}
                      disabled={!isClickable}
                      title={!isClickable ? label : `Book ${slot.startTime}`}
                    >
                      <span className="bk-slot-time">{slot.startTime}</span>
                      {slot.price && status === 'open' && (
                        <span className="bk-slot-price">
                          Rs {slot.price}
                        </span>
                      )}
                      <span className="bk-slot-label">{label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })
      ) : (
        // Flat grid if grouping doesn't work
        <div className="bk-slot-grid">
          {slots.map((slot, idx) => {
            const status        = getSlotStatus(slot, selectedSlot)
            const { cls, label } = SLOT_STATUS[status]
            const isClickable   = slot.available

            return (
              <button
                key={idx}
                type="button"
                className={`bk-slot ${cls}`}
                onClick={() => isClickable && onSelectSlot(slot)}
                disabled={!isClickable}
                title={label}
              >
                <span className="bk-slot-time">{slot.startTime}</span>
                <span className="bk-slot-label">{label}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default SlotPicker