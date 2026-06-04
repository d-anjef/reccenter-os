const SlotPicker = ({ slots, selectedSlot, onSelectSlot }) => {
  if (!slots || slots.length === 0) {
    return (
      <div className="bk-empty-slots">
        <p>No slots available for this date</p>
      </div>
    )
  }

  return (
    <div className="bk-slot-grid">
      {slots.map((slot, idx) => {
        const isSelected = selectedSlot?.startTime === slot.startTime
        const isBooked = !slot.available && slot.reason === 'booked'
        const isClosed = !slot.available && slot.reason === 'closed'
        const isEvent = !slot.available && slot.reason === 'event'
        const isPast = !slot.available && slot.reason === 'past'

        let statusClass = 'bk-slot-open'
        let statusLabel = 'Open'

        if (isSelected) {
          statusClass = 'bk-slot-selected'
          statusLabel = 'Selected'
        } else if (isPast) {
          statusClass = 'bk-slot-past'
          statusLabel = 'Past'
        } else if (isEvent) {
          statusClass = 'bk-slot-event'
          statusLabel = 'Event'
        } else if (isBooked) {
          statusClass = 'bk-slot-booked'
          statusLabel = 'Booked'
        } else if (isClosed) {
          statusClass = 'bk-slot-closed'
          statusLabel = 'Closed'
        }

        return (
          <button
            key={idx}
            type="button"
            className={`bk-slot ${statusClass}`}
            onClick={() => slot.available && onSelectSlot(slot)}
            disabled={!slot.available}
          >
            <span className="bk-slot-time">{slot.startTime}</span>
            <span className="bk-slot-status">{statusLabel}</span>
          </button>
        )
      })}
    </div>
  )
}

export default SlotPicker