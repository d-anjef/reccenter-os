import { useState, useEffect } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import axiosInstance from '../../../services/axiosInstance'
import FutsalBookingForm from '../components/FutsalBookingForm'
import SwimmingBookingForm from '../components/SwimmingBookingForm'
import GymMembershipForm from '../components/GymMembershipForm.jsx'
import '../../../components/layout/layout.styles.css'

const BookingPage = () => {
  const [facilities, setFacilities] = useState([])
  const [selectedFacility, setSelectedFacility] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const response = await axiosInstance.get('/facilities/public')
        setFacilities(response.data.data || [])
      } catch (error) {
        console.error('Failed to fetch facilities:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchFacilities()
  }, [])

  if (loading) {
    return (
      <DashboardShell>
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" />
        </div>
      </DashboardShell>
    )
  }

  if (selectedFacility) {
    return (
      <DashboardShell>
        <button
          onClick={() => setSelectedFacility(null)}
          className="btn btn-secondary mb-6"
        >
          ← Back to Facilities
        </button>

        {selectedFacility.type === 'futsal' && (
          <FutsalBookingForm
            facility={selectedFacility}
            onSuccess={() => setSelectedFacility(null)}
          />
        )}
        {selectedFacility.type === 'swimming' && (
          <SwimmingBookingForm
            facility={selectedFacility}
            onSuccess={() => setSelectedFacility(null)}
          />
        )}
        {['gym', 'cardio', 'zumba'].includes(selectedFacility.type) && (
          <GymMembershipForm
            facility={selectedFacility}
            onSuccess={() => setSelectedFacility(null)}
          />
        )}
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Book a Facility</h1>
        <p className="text-muted">Select a facility to get started</p>
      </div>

      <div className="grid-3">
        {facilities.map((facility) => (
          <div key={facility._id} className="card" style={{ cursor: 'pointer' }}>
            <div style={{ position: 'relative', padding: '1.5rem' }}>
              <span
                className="badge badge-primary"
                style={{ position: 'absolute', top: '1rem', right: '1rem' }}
              >
                {facility.type}
              </span>

              <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>
                {facility.name}
              </h3>

              <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>
                {facility.description || 'No description available'}
              </p>

              {facility.dayPassPrice && (
                <div className="text-muted mb-4" style={{ fontSize: '0.875rem' }}>
                  💰 Day Pass: Rs {facility.dayPassPrice}
                </div>
              )}

              {facility.pricingTiers?.length > 0 && (
                <div className="text-muted mb-4" style={{ fontSize: '0.875rem' }}>
                  💰 From Rs {facility.pricingTiers[0].price}/slot
                </div>
              )}

              {facility.ticketPricing?.length > 0 && (
                <div className="text-muted mb-4" style={{ fontSize: '0.875rem' }}>
                  💰 Tickets from Rs {Math.min(...facility.ticketPricing.map(t => t.price))}
                </div>
              )}

              <button
                onClick={() => setSelectedFacility(facility)}
                className="btn btn-primary w-full"
              >
                Book Now →
              </button>
            </div>
          </div>
        ))}
      </div>

      {facilities.length === 0 && (
        <div className="empty-state" style={{ padding: '60px' }}>
          <div className="empty-state-icon">🏢</div>
          <p className="text-muted">No facilities available for booking</p>
        </div>
      )}
    </DashboardShell>
  )
}

export default BookingPage