
import { useState, useEffect } from 'react'
import { useParams, Link }     from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import '../facility.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', gym: '🏋️', swimming: '🏊', cardio: '🏃', zumba: '💃',
}

const FacilityDetail = () => {
  const { id }                        = useParams()
  const [facility, setFacility]       = useState(null)
  const [isLoading, setIsLoading]     = useState(true)

  useEffect(() => {
    const fetchFacility = async () => {
      try {
        const response = await axiosInstance.get('/facilities/' + id)
        setFacility(response.data?.data)
      } catch {
        setFacility(null)
      } finally {
        setIsLoading(false)
      }
    }
    fetchFacility()
  }, [id])

  if (isLoading) {
    return (
      <DashboardShell>
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      </DashboardShell>
    )
  }

  if (!facility) {
    return (
      <DashboardShell>
        <div className="empty-state card">
          <div className="empty-state-icon">❌</div>
          <h3 style={{ color: 'var(--color-text)' }}>Facility not found</h3>
          <Link to="/member/facilities" className="btn btn-primary btn-sm mt-4">
            Back to Facilities
          </Link>
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">{facility.name}</h1>
        <Link
          to={'/member/book?facility=' + facility._id}
          className="btn btn-primary"
        >
          Book Now
        </Link>
      </div>

      <div className="facility-detail-header">
        <div className="facility-detail-image">
          {facility.images?.[0] ? (
            <img src={facility.images[0]} alt={facility.name} />
          ) : (
            FACILITY_ICONS[facility.type] ?? '🏟️'
          )}
        </div>

        <div className="facility-detail-info">
          <span className="facility-detail-type">{facility.type}</span>

          {facility.description && (
            <p className="text-muted mb-4">{facility.description}</p>
          )}

          <div className="facility-info-grid">
            <div className="facility-info-item">
              <span className="facility-info-label">Capacity</span>
              <span className="facility-info-value">{facility.capacity} people</span>
            </div>
            <div className="facility-info-item">
              <span className="facility-info-label">Slot Duration</span>
              <span className="facility-info-value">
                {facility.slotDurationMinutes ?? facility.sessionDurationMinutes ?? 60} minutes
              </span>
            </div>
            <div className="facility-info-item">
              <span className="facility-info-label">Advance Booking</span>
              <span className="facility-info-value">{facility.advanceBookingDays ?? 7} days</span>
            </div>
            <div className="facility-info-item">
              <span className="facility-info-label">Cancellation</span>
              <span className="facility-info-value">{facility.cancellationHours ?? 2} hours before</span>
            </div>
          </div>

          {/* Pricing */}
          {facility.pricingTiers?.length > 0 && (
            <div className="mt-4">
              <span className="facility-info-label">Pricing Tiers</span>
              <div className="flex flex-gap-3 mt-4" style={{ flexWrap: 'wrap' }}>
                {facility.pricingTiers.map((tier, index) => (
                  <div key={index} className="card" style={{ padding: '12px 16px', minWidth: '120px' }}>
                    <div className="text-xs text-muted font-medium">{tier.label}</div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary-light)' }}>
                      Rs. {tier.price}
                    </div>
                    <div className="text-xs text-muted">{tier.from} – {tier.to}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {facility.dayPassPrice && (
            <div className="mt-4">
              <span className="facility-info-label">Day Pass</span>
              <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--color-primary-light)', marginTop: '4px' }}>
                Rs. {facility.dayPassPrice}
              </div>
            </div>
          )}

          {facility.ticketPricing?.length > 0 && (
            <div className="mt-4">
              <span className="facility-info-label">Ticket Pricing</span>
              <div className="flex flex-gap-3 mt-4" style={{ flexWrap: 'wrap' }}>
                {facility.ticketPricing.map((ticket, index) => (
                  <div key={index} className="card" style={{ padding: '12px 16px', minWidth: '100px' }}>
                    <div className="text-xs text-muted font-medium" style={{ textTransform: 'capitalize' }}>
                      {ticket.category}
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary-light)' }}>
                      Rs. {ticket.price}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  )
}

export default FacilityDetail