import { useState, useEffect } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import axiosInstance from '../../../services/axiosInstance'
import FutsalBookingForm from '../components/FutsalBookingForm'
import SwimmingBookingForm from '../components/SwimmingBookingForm'
import GymMembershipForm from '../components/GymMembershipForm'
import '../booking.forms.css'

const FACILITY_TABS = [
  {
    type: 'futsal',
    label: 'Futsal',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20M12 2a14.5 14.5 0 0 1 0 20M2 12h20" />
      </svg>
    ),
  },
  {
    type: 'swimming',
    label: 'Swimming',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 12c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 18c2-2 4-2 6 0s4 2 6 0 4-2 6 0M2 6c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
      </svg>
    ),
  },
  {
    type: 'gym',
    label: 'Gym',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6.5 6.5h11M6.5 17.5h11M3 9v6M21 9v6M7 7v10M17 7v10" />
      </svg>
    ),
  },
  {
    type: 'cardio',
    label: 'Cardio',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
  },
  {
    type: 'zumba',
    label: 'Zumba',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
]

const BookingPage = () => {
  const [facilities, setFacilities] = useState([])
  const [activeType, setActiveType] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const response = await axiosInstance.get('/facilities')
        const data = response.data?.data
        let facilitiesList = []
        if (Array.isArray(data)) facilitiesList = data
        else if (Array.isArray(data?.facilities)) facilitiesList = data.facilities
        else if (Array.isArray(data?.items)) facilitiesList = data.items

        setFacilities(facilitiesList)

        // auto-select first available type
        const firstType = FACILITY_TABS.find((t) =>
          facilitiesList.some((f) => f.type === t.type)
        )?.type
        setActiveType(firstType || null)
      } catch (err) {
        console.error('Failed to fetch facilities:', err)
        setError(err.response?.data?.message || 'Failed to load facilities')
        setFacilities([])
      } finally {
        setLoading(false)
      }
    }
    fetchFacilities()
  }, [])

  const facilityForType = facilities.find((f) => f.type === activeType)
  const availableTypes = FACILITY_TABS.map((t) => ({
    ...t,
    available: facilities.some((f) => f.type === t.type),
  }))

  if (loading) {
    return (
      <DashboardShell>
        <div className="booking-loading">
          <div className="spinner-dark" />
          <p>Loading facilities...</p>
        </div>
      </DashboardShell>
    )
  }

  if (error) {
    return (
      <DashboardShell>
        <div className="booking-error">
          <strong>Error:</strong> {error}
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <div className="booking-page">
        {/* Facility Tabs */}
        <div className="facility-tabs">
          {availableTypes.map((tab) => (
            <button
              key={tab.type}
              type="button"
              className={`facility-tab ${activeType === tab.type ? 'is-active' : ''} ${
                !tab.available ? 'is-disabled' : ''
              }`}
              onClick={() => tab.available && setActiveType(tab.type)}
              disabled={!tab.available}
            >
              <span className="facility-tab-icon">{tab.icon}</span>
              <span className="facility-tab-label">{tab.label}</span>
              {activeType === tab.type && <span className="facility-tab-dot" />}
            </button>
          ))}
        </div>

        {/* Active Form */}
        {!facilityForType ? (
          <div className="booking-empty">
            <div className="booking-empty-icon">🏟️</div>
            <h3>No facility available</h3>
            <p>This facility type is not yet configured for your center.</p>
          </div>
        ) : (
          <>
            {facilityForType.type === 'futsal' && (
              <FutsalBookingForm facility={facilityForType} />
            )}
            {facilityForType.type === 'swimming' && (
              <SwimmingBookingForm facility={facilityForType} />
            )}
            {['gym', 'cardio', 'zumba'].includes(facilityForType.type) && (
              <GymMembershipForm facility={facilityForType} />
            )}
          </>
        )}
      </div>
    </DashboardShell>
  )
}

export default BookingPage