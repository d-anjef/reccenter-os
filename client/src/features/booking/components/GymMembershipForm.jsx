import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createBookingApi } from '../services/booking.api'
import '../../../components/layout/layout.styles.css'

const GymMembershipForm = ({ facility, onSuccess }) => {
  const navigate = useNavigate()
  const [bookingType, setBookingType] = useState('membership')
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    facilityTypes: [facility.type],
    duration: 30,
    paymentMethod: 'cash',
  })
  const [loading, setLoading] = useState(false)

  const PRICING = {
    gym: 2000,
    cardio: 1000,
    zumba: 1000,
  }

  const calculatePrice = () => {
    if (bookingType === 'daypass') {
      return facility.dayPassPrice || 500
    }

    return formData.facilityTypes.reduce((sum, type) => sum + (PRICING[type] || 0), 0)
  }

  const handleFacilityToggle = (type) => {
    if (formData.facilityTypes.includes(type)) {
      setFormData({
        ...formData,
        facilityTypes: formData.facilityTypes.filter((t) => t !== type),
      })
    } else {
      setFormData({
        ...formData,
        facilityTypes: [...formData.facilityTypes, type],
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (bookingType === 'membership' && formData.facilityTypes.length === 0) {
      alert('Please select at least one facility')
      return
    }

    setLoading(true)

    try {
      const payload = {
        facilityId: facility._id,
        bookingType:
          bookingType === 'daypass'
            ? `${facility.type}_daypass`
            : `${facility.type}_membership`,
        date: formData.date,
        paymentMethod: formData.paymentMethod,
      }

      if (bookingType === 'membership') {
        payload.facilityTypes = formData.facilityTypes
        payload.duration = formData.duration
      }

      await createBookingApi(payload)
      alert(
        bookingType === 'membership'
          ? 'Membership created successfully!'
          : 'Day pass booked successfully!'
      )
      if (onSuccess) onSuccess()
      navigate('/member/bookings')
    } catch (error) {
      alert(error.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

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
                value="membership"
                checked={bookingType === 'membership'}
                onChange={(e) => setBookingType(e.target.value)}
              />
              Monthly Membership
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="bookingType"
                value="daypass"
                checked={bookingType === 'daypass'}
                onChange={(e) => setBookingType(e.target.value)}
              />
              Day Pass (Rs {facility.dayPassPrice || 500})
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {bookingType === 'membership' && (
            <>
              <div className="form-group">
                <label className="form-label">Select Facilities</label>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.facilityTypes.includes('gym')}
                      onChange={() => handleFacilityToggle('gym')}
                    />
                    Gym (Rs 2,000/month)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.facilityTypes.includes('cardio')}
                      onChange={() => handleFacilityToggle('cardio')}
                    />
                    Cardio (Rs 1,000/month)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.facilityTypes.includes('zumba')}
                      onChange={() => handleFacilityToggle('zumba')}
                    />
                    Zumba (Rs 1,000/month)
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Duration</label>
                <select
                  className="form-control"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: Number(e.target.value) })
                  }
                  required
                >
                  <option value={30}>1 Month</option>
                  <option value={90}>3 Months (10% off)</option>
                  <option value={180}>6 Months (15% off)</option>
                </select>
              </div>
            </>
          )}

          {bookingType === 'daypass' && (
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                type="date"
                className="form-control"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <select
              className="form-control"
              value={formData.paymentMethod}
              onChange={(e) =>
                setFormData({ ...formData, paymentMethod: e.target.value })
              }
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
              {loading ? 'Processing...' : `Confirm (Rs ${calculatePrice()})`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default GymMembershipForm