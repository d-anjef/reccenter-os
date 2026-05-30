
import { useState, useEffect }         from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import DashboardShell                   from '../../../components/layout/DashboardShell'
import axiosInstance                     from '../../../services/axiosInstance'
import toast                            from 'react-hot-toast'
import '../booking.styles.css'
import '../../facility/facility.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', gym: '🏋️', swimming: '🏊', cardio: '🏃', zumba: '💃',
}

const BookingPage = () => {
  const [searchParams]                        = useSearchParams()
  const navigate                              = useNavigate()
  const preselectedFacility                   = searchParams.get('facility')

  const [step, setStep]                       = useState(preselectedFacility ? 2 : 1)
  const [facilities, setFacilities]           = useState([])
  const [selectedFacility, setSelectedFacility] = useState(null)
  const [selectedDate, setSelectedDate]       = useState('')
  const [slots, setSlots]                     = useState([])
  const [selectedSlot, setSelectedSlot]       = useState(null)
  const [paymentMethod, setPaymentMethod]     = useState('')
  const [isLoading, setIsLoading]             = useState(false)
  const [slotsLoading, setSlotsLoading]       = useState(false)

  // Generate next 7 days
  const getDateChips = () => {
    const days = []
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
    for (let i = 0; i < 7; i++) {
      const date = new Date()
      date.setDate(date.getDate() + i)
      days.push({
        label    : i === 0 ? 'Today' : dayNames[date.getDay()],
        date     : date.toISOString().split('T')[0],
        dayNumber: date.getDate(),
      })
    }
    return days
  }

  // Fetch facilities
  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const response = await axiosInstance.get('/facilities?limit=50')
        const list     = response.data?.data?.facilities ?? []
        setFacilities(list)

        if (preselectedFacility) {
          const found = list.find((f) => f._id === preselectedFacility)
          if (found) setSelectedFacility(found)
        }
      } catch {
        setFacilities([])
      }
    }
    fetchFacilities()
  }, [preselectedFacility])

  // Fetch slots when facility + date selected
  useEffect(() => {
    if (!selectedFacility || !selectedDate) return

    const fetchSlots = async () => {
      setSlotsLoading(true)
      try {
        const slotTypes = ['futsal', 'cardio']
        const endpoint  = slotTypes.includes(selectedFacility.type)
          ? '/facilities/' + selectedFacility._id + '/slots'
          : '/facilities/' + selectedFacility._id + '/swimming-sessions'

        const response = await axiosInstance.get(endpoint, { params: { date: selectedDate } })
        setSlots(response.data?.data?.slots ?? response.data?.data?.sessions ?? [])
      } catch {
        setSlots([])
      } finally {
        setSlotsLoading(false)
      }
    }
    fetchSlots()
  }, [selectedFacility, selectedDate])

  const handleFacilitySelect = (facility) => {
    setSelectedFacility(facility)
    setSelectedSlot(null)
    setSlots([])
    setStep(2)
  }

  const handleSubmit = async () => {
    if (!selectedFacility || !selectedDate || !selectedSlot || !paymentMethod) {
      toast.error('Please complete all booking details')
      return
    }

    setIsLoading(true)
    try {
      const bookingTypeMap = {
        futsal  : 'futsal_slot',
        cardio  : 'cardio_slot',
        swimming: 'swimming_ticket',
        gym     : 'gym_daypass',
      }

      await axiosInstance.post('/bookings', {
        facilityId   : selectedFacility._id,
        bookingType  : bookingTypeMap[selectedFacility.type] ?? 'futsal_slot',
        date         : selectedDate,
        startTime    : selectedSlot.startTime,
        paymentMethod,
      })

      toast.success('Booking created successfully!')
      navigate('/member/bookings')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Booking failed')
    } finally {
      setIsLoading(false)
    }
  }

  const dateChips = getDateChips()

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Book a Facility</h1>
      </div>

      <div className="booking-layout">
        {/* ── Main Area ──────────────────────────────────────────────────────── */}
        <div>

          {/* Step 1: Select Facility */}
          {step === 1 && (
            <div>
              <h2 className="dash-section-title mb-4">Choose a facility</h2>
              <div className="facility-cards">
                {facilities.map((facility) => (
                  <div
                    key={facility._id}
                    className="facility-card"
                    onClick={() => handleFacilitySelect(facility)}
                  >
                    <div className="facility-card-image">
                      {FACILITY_ICONS[facility.type] ?? '🏟️'}
                      <span className="facility-type-badge">{facility.type}</span>
                    </div>
                    <div className="facility-card-body">
                      <div className="facility-card-name">{facility.name}</div>
                      <div className="facility-card-meta">
                        <span className="facility-card-meta-item">👥 {facility.capacity}</span>
                        <span className="facility-card-price">
                          {facility.pricingTiers?.[0]?.price
                            ? 'Rs. ' + facility.pricingTiers[0].price
                            : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Select Date & Slot */}
          {step >= 2 && selectedFacility && (
            <div>
              <div className="flex items-center flex-gap-3 mb-4">
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setStep(1); setSelectedFacility(null); setSelectedSlot(null) }}
                >
                  ← Back
                </button>
                <h2 className="dash-section-title">
                  {FACILITY_ICONS[selectedFacility.type]} {selectedFacility.name}
                </h2>
              </div>

              {/* Date selector */}
              <div className="date-selector">
                {dateChips.map((d) => (
                  <div
                    key={d.date}
                    className={'date-chip' + (selectedDate === d.date ? ' date-selected' : '')}
                    onClick={() => { setSelectedDate(d.date); setSelectedSlot(null) }}
                  >
                    <span className="date-chip-day">{d.label}</span>
                    <span className="date-chip-date">{d.dayNumber}</span>
                  </div>
                ))}
              </div>

              {/* Slots */}
              {selectedDate && (
                <div>
                  <h3 className="dash-section-title mb-4">Available Slots</h3>
                  {slotsLoading ? (
                    <div className="flex-center p-8">
                      <div className="spinner spinner-primary" style={{ width: 28, height: 28 }} />
                    </div>
                  ) : slots.length > 0 ? (
                    <div className="slot-grid">
                      {slots.map((slot, index) => {
                        const isAvailable = slot.isAvailable !== false && slot.spotsLeft !== 0
                        const isSelected  = selectedSlot?.startTime === slot.startTime

                        return (
                          <div
                            key={index}
                            className={
                              'slot-card' +
                              (!isAvailable ? ' slot-booked' : '') +
                              (isSelected ? ' slot-selected' : '')
                            }
                            onClick={() => isAvailable && setSelectedSlot(slot)}
                          >
                            <span className="slot-time">{slot.startTime}</span>
                            <span className="slot-time" style={{ fontSize: '11px', color: 'var(--color-text-faint)' }}>
                              to {slot.endTime}
                            </span>
                            {slot.price != null && (
                              <span className="slot-price">Rs. {slot.price}</span>
                            )}
                            {slot.spotsLeft != null && (
                              <span className="slot-price">{slot.spotsLeft} spots</span>
                            )}
                            <span className="slot-status">
                              {!isAvailable ? 'Booked' : isSelected ? 'Selected' : 'Available'}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="card text-center p-6">
                      <p className="text-muted">No slots available for this date</p>
                    </div>
                  )}
                </div>
              )}

              {/* Payment Method */}
              {selectedSlot && (
                <div className="mt-8">
                  <h3 className="dash-section-title mb-4">Payment Method</h3>
                  <div className="payment-methods">
                    {[
                      { id: 'esewa',  icon: '💚', name: 'Esewa'  },
                      { id: 'khalti', icon: '💜', name: 'Khalti' },
                      { id: 'cash',   icon: '💵', name: 'Cash'   },
                    ].map((method) => (
                      <div
                        key={method.id}
                        className={'payment-method' + (paymentMethod === method.id ? ' payment-selected' : '')}
                        onClick={() => setPaymentMethod(method.id)}
                      >
                        <span className="payment-method-icon">{method.icon}</span>
                        <span className="payment-method-name">{method.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Booking Summary Sidebar ────────────────────────────────────────── */}
        <div className="booking-summary-card">
          <div className="booking-summary-title">Booking Summary</div>

          {selectedFacility ? (
            <>
              <div className="booking-summary-row">
                <span className="booking-summary-label">Facility</span>
                <span className="booking-summary-value">{selectedFacility.name}</span>
              </div>
              <div className="booking-summary-row">
                <span className="booking-summary-label">Type</span>
                <span className="booking-summary-value" style={{ textTransform: 'capitalize' }}>
                  {selectedFacility.type}
                </span>
              </div>
              {selectedDate && (
                <div className="booking-summary-row">
                  <span className="booking-summary-label">Date</span>
                  <span className="booking-summary-value">{selectedDate}</span>
                </div>
              )}
              {selectedSlot && (
                <div className="booking-summary-row">
                  <span className="booking-summary-label">Time</span>
                  <span className="booking-summary-value">
                    {selectedSlot.startTime} – {selectedSlot.endTime}
                  </span>
                </div>
              )}
              {paymentMethod && (
                <div className="booking-summary-row">
                  <span className="booking-summary-label">Payment</span>
                  <span className="booking-summary-value" style={{ textTransform: 'capitalize' }}>
                    {paymentMethod}
                  </span>
                </div>
              )}
              {selectedSlot?.price != null && (
                <div className="booking-summary-row booking-summary-total">
                  <span className="booking-summary-label" style={{ fontWeight: 700 }}>Total</span>
                  <span className="booking-summary-value">Rs. {selectedSlot.price}</span>
                </div>
              )}

              <button
                className="btn btn-primary btn-full mt-4"
                disabled={!selectedDate || !selectedSlot || !paymentMethod || isLoading}
                onClick={handleSubmit}
              >
                {isLoading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </>
          ) : (
            <p className="text-muted text-sm text-center p-4">
              Select a facility to see booking details
            </p>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}

export default BookingPage