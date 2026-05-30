
import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import '../facility.styles.css'

const FACILITY_ICONS = {
  futsal  : '⚽',
  gym     : '🏋️',
  swimming: '🏊',
  cardio  : '🏃',
  zumba   : '💃',
}

const FacilitiesPage = () => {
  const [facilities, setFacilities] = useState([])
  const [isLoading, setIsLoading]   = useState(true)
  const [filter, setFilter]         = useState('')

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const params = { limit: 50 }
        if (filter) params.type = filter

        const response = await axiosInstance.get('/facilities', { params })
        setFacilities(response.data?.data?.facilities ?? [])
      } catch {
        setFacilities([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchFacilities()
  }, [filter])

  const facilityTypes = ['', 'futsal', 'gym', 'swimming', 'cardio', 'zumba']

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Facilities</h1>
        <div className="flex flex-gap-2">
          {facilityTypes.map((type) => (
            <button
              key={type}
              className={'btn btn-sm ' + (filter === type ? 'btn-primary' : 'btn-ghost')}
              onClick={() => setFilter(type)}
            >
              {type ? (FACILITY_ICONS[type] + ' ' + type.charAt(0).toUpperCase() + type.slice(1)) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : facilities.length > 0 ? (
        <div className="facility-cards">
          {facilities.map((facility) => (
            <Link
              key={facility._id}
              to={'/member/facilities/' + facility._id}
              className="facility-card"
            >
              <div className="facility-card-image">
                {facility.images?.[0] ? (
                  <img src={facility.images[0]} alt={facility.name} />
                ) : (
                  FACILITY_ICONS[facility.type] ?? '🏟️'
                )}
                <span className="facility-type-badge">{facility.type}</span>
              </div>
              <div className="facility-card-body">
                <div className="facility-card-name">{facility.name}</div>
                <div className="facility-card-desc">
                  {facility.description || 'No description available'}
                </div>
                <div className="facility-card-meta">
                  <span className="facility-card-meta-item">
                    👥 {facility.capacity} capacity
                  </span>
                  <span className="facility-card-meta-item">
                    ⏱️ {facility.slotDurationMinutes ?? facility.sessionDurationMinutes ?? 60}min
                  </span>
                  <span className="facility-card-price">
                    {facility.pricingTiers?.[0]?.price
                      ? 'Rs. ' + facility.pricingTiers[0].price
                      : facility.dayPassPrice
                        ? 'Rs. ' + facility.dayPassPrice
                        : facility.ticketPricing?.[0]?.price
                          ? 'From Rs. ' + facility.ticketPricing[0].price
                          : ''}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏟️</div>
          <h3 style={{ color: 'var(--color-text)' }}>No facilities found</h3>
          <p className="text-muted text-sm">
            {filter ? 'No ' + filter + ' facilities available.' : 'No facilities have been set up yet.'}
          </p>
        </div>
      )}
    </DashboardShell>
  )
}

export default FacilitiesPage