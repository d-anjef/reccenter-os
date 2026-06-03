import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBookingApi } from '../services/booking.api'
import '../../../components/layout/layout.styles.css'

const SwimmingBookingForm = ({ facility, onSuccess }) => {
  const navigate = useNavigate()
  const [bookingType, setBookingType] = useState('ticket')
  const [formData, setFormData] = useState({
    date: '',
    startTime: '10:00',
    ticketCategory: 'adult',
    numberOfPeople: 1,
    studentIdNumber: '',
    paymentMethod: 'cash',
  })
  const [loading, setLoading] = useState(false)

  const calculatePrice = () => {
    if (bookingType === 'training') return 3500

    const ticket = facility.ticketPricing?.find(
      (t) => t.category === formData.ticketCategory
    )
    if (!ticket) return 0

    const basePrice = ticket.price * formData.numberOfPeople
    let discount = 0

    if (formData.numberOfPeople >= 50) discount = 15
    else if (formData.numberOfPeople >= 10) discount = 10

    return basePrice - (basePrice * discount) / 100
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const payload = {
        facilityId: facility._id,
        bookingType: bookingType === 'training' ? 'swimming_training' : 'swimming_ticket',
        date: formData.date,
        startTime: formData.startTime,
        paymentMethod: formData.paymentMethod,
      }

      if (bookingType === 'ticket') {
        payload.ticketCategory = formData.ticketCategory
        payload.numberOfPeople = formData.numberOfPeople
        if (formData.ticketCategory === 'student') {
          payload.studentIdNumber = formData.studentIdNumber
        }
      }

      await createBookingApi(payload)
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

  return (
    <div className="card">
      <div className="card-header">
        <h2>Book {facility.name}</h2>
      </div>

      <div className="card-body">
        <div className="form-group">
          <label className="form-label">Booking Type</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="bookingType"
                value="ticket"
                checked={bookingType === 'ticket'}
                onChange={(e) => setBookingType(e.target.value)}
              />
              Day Pass Ticket
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="bookingType"
                value="training"
                checked={bookingType === 'training'}
                onChange={(e) => setBookingType(e.target.value)}
              />
              Training Package (Rs 3,500/month)
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-control"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              min={minDate}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Time</label>
            <input
              type="time"
              className="form-control"
              value={formData.startTime}
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              required
            />
          </div>

          {bookingType === 'ticket' && (
            <>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={formData.ticketCategory}
                  onChange={(e) => setFormData({ ...formData, ticketCategory: e.target.value })}
                  required
                >
                  <option value="child">Child (Rs 150)</option>
                  <option value="student">Student (Rs 200)</option>
                  <option value="adult">Adult (Rs 250)</option>
                </select>
              </div>

              {formData.ticketCategory === 'student' && (
                <div className="form-group">
                  <label className="form-label">Student ID Number</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formData.studentIdNumber}
                    onChange={(e) => setFormData({ ...formData, studentIdNumber: e.target.value })}
                    placeholder="Will be verified at counter"
                    required
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Number of People</label>
                <input
                  type="number"
                  className="form-control"
                  value={formData.numberOfPeople}
                  onChange={(e) => setFormData({ ...formData, numberOfPeople: Number(e.target.value) })}
                  min={1}
                  required
                />
                {formData.numberOfPeople >= 10 && (
                  <small className="text-success">
                    {formData.numberOfPeople >= 50 ? '15%' : '10%'} group discount applied!
                  </small>
                )}
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <select
              className="form-control"
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              required
            >
              <option value="cash">Cash (Pay at counter)</option>
              <option value="khalti">Khalti</option>
              <option value="esewa">eSewa</option>
            </select>
          </div>

          <div className="alert alert-info">
            <strong>Total Amount: Rs {calculatePrice()}</strong>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => onSuccess && onSuccess()}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Booking...' : `Confirm Booking (Rs ${calculatePrice()})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default SwimmingBookingForm