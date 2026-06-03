import './SlotPicker.css'

const SlotPicker = ({ slots, selectedSlot, onSelectSlot }) => {
  if (!slots || slots.length === 0) {
    return (
      <div className="empty-state" style={{ padding: '2rem' }}>
        <p className="text-muted">No slots available for this date</p>
      </div>
    )
  }

  return (
    <div className="slot-picker">
      {slots.map((slot, index) => (
        <button
          key={index}
          type="button"
          className={`slot-btn ${
            !slot.available
              ? 'slot-booked'
              : selectedSlot?.startTime === slot.startTime
              ? 'slot-selected'
              : 'slot-available'
          }`}
          onClick={() => slot.available && onSelectSlot(slot)}
          disabled={!slot.available}
        >
          <div className="slot-time">
            {slot.startTime} - {slot.endTime}
          </div>
          <div className="slot-price">
            {slot.available ? `Rs ${slot.price}` : 'Booked'}
          </div>
        </button>
      ))}
    </div>
  )
}

export default SlotPicker