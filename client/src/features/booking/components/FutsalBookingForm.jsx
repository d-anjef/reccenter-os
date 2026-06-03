import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBookingApi, getAvailableSlotsApi, getLoyaltyStatusApi } from '../services/booking.api'
import SlotPicker from './SlotPicker'
import '../../../components/layout/layout.styles.css'

const FutsalBookingForm = ({ facility, onSuccess }) => {
  const navigate = useNavigate()
  const [date, setDate] = useState('')
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [slots, setSlots] = useState([])
  const [loyaltyStatus, setLoyaltyStatus] = useState(null)
  const [useFreeGame, setUseFreeGame] = useState(false)
  const [advanceAmount, setAdvanceAmount] = useState(500)
  const [paymentMethod, setPaymentMethod] = useState('cash')
  const [loading, setLoading] = useState(false)
  const [slotsLoading, setSlotsLoading] = useState(false)

  useEffect(() => {
    const fetchLoyalty = async () => {
      try {
        const response = await getLoyaltyStatusApi()
        setLoyaltyStatus(response.data.data)
      } catch (error) {
        console.error('Failed to fetch loyalty status:', error)
      }
    }
    fetchLoyalty()
  }, [])

  useEffect(() => {
    if (date) {
      fetchSlots()
    }
  }, [date])

  const fetchSlots = async () => {
    setSlotsLoading(true)
    try {
      const response = await getAvailableSlotsApi(facility._id, date)
      setSlots(response.data.data.slots || [])
    } catch (error) {
      console.error('Failed to fetch slots:', error)
    } finally {
      setSlotsLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedSlot) {
      alert('Please select a time slot')
      return
    }

    if (!useFreeGame && advanceAmount < 500) {
      alert('Minimum advance payment is Rs 500')
      return
    }

    setLoading(true)
    try {
      await createBookingApi({
        facilityId: facility._id,
        bookingType: 'futsal_slot',
        date,
        startTime: selectedSlot.startTime,
        paymentMethod,
        advancePaid: useFreeGame ? 0 : advanceAmount,
        useFreeGameReward: useFreeGame,
      })

      alert('Booking created successfully!')
      if (onSuccess) onSuccess()
      navigate('/member/bookings')
    } catch (error) {
      alert(error.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const minDate = new Date().toISOString().split('T')[0]
  const maxDate = new Date(Date.now() + facility.advanceBookingDays * 24 * 60 * 60 * 1000)
    .toISOString()
    .split('T')[0]

  return (
    <div className="card">
      <div className="card-header">
        <h2>Book {facility.name}</h2>
      </div>

      <div className="card-body">
        {loyaltyStatus && loyaltyStatus.freeGamesAvailable > 0 && (
          <div className="alert alert-success mb-6">
            <strong>🎁 You have {loyaltyStatus.freeGamesAvailable} free game(s) available!</strong>
            <label className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={useFreeGame}
                onChange={(e) => {
                  setUseFreeGame(e.target.checked)
                  if (e.target.checked) setAdvanceAmount(0)
                  else setAdvanceAmount(500)
                }}
              />
              Use free game
            </label>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Select Date</label>
            <input
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={minDate}
              max={maxDate}
              required
            />
          </div>

          {date && (
            <div className="form-group">
              <label className="form-label">Select Time Slot</label>
              {slotsLoading ? (
                <div className="flex-center p-8">
                  <div className="spinner spinner-primary" />
                </div>
              ) : (
                <SlotPicker
                  slots={slots}
                  selectedSlot={selectedSlot}
                  onSelectSlot={setSelectedSlot}
                />
              )}
            </div>
          )}

          {selectedSlot && !useFreeGame && (
            <>
              <div className="form-group">
                <label className="form-label">Advance Payment (Min Rs 500)</label>
                <input
                  type="number"
                  className="form-control"
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(Number(e.target.value))}
                  min={500}
                  max={selectedSlot.price}
                  required
                />
                <small className="text-muted">
                  Total: Rs {selectedSlot.price} | Remaining: Rs {selectedSlot.price - advanceAmount}
                </small>
              </div>

              <div className="form-group">
                <label className="form-label">Payment Method</label>
                <select
                  className="form-control"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  required
                >
                  <option value="cash">Cash (Pay at counter)</option>
                  <option value="khalti">Khalti</option>
                  <option value="esewa">eSewa</option>
                </select>
              </div>
            </>
          )}

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => onSuccess && onSuccess()}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !selectedSlot}
            >
              {loading ? 'Booking...' : useFreeGame ? 'Confirm Free Game' : `Pay Advance Rs ${advanceAmount}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default FutsalBookingForm