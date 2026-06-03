// client/src/features/tenant/components/FacilitiesShowcase.jsx
// Reads section labels from tenant.landingPage.sectionLabels

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'
import axiosInstance from '../../../services/axiosInstance'

const FACILITY_META = {
  futsal  : { label: 'Futsal',   color: '#10b981' },
  gym     : { label: 'Gym',      color: '#3b82f6' },
  swimming: { label: 'Swimming', color: '#0ea5e9' },
  cardio  : { label: 'Cardio',   color: '#f59e0b' },
  zumba   : { label: 'Zumba',    color: '#ec4899' },
}

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const FacilitiesShowcase = () => {
  const { tenant }                = useTenant()
  const [facilities, setFacilities] = useState([])
  const [isLoading,  setIsLoading]  = useState(true)

  const labels = tenant?.landingPage?.sectionLabels ?? {}
  const eyebrow = labels.facilitiesEyebrow ?? 'What we offer'
  const heading = labels.facilitiesHeading ?? 'Facilities built for performance'
  const intro   = labels.facilitiesIntro ??
    'From competitive futsal courts to a fully equipped gym, every space is ' +
    'designed for comfort, safety, and results.'

  useEffect(() => {
    const load = async () => {
      try {
        const response = await axiosInstance.get('/facilities/public')
        setFacilities(response.data?.data?.facilities ?? [])
      } catch {
        setFacilities([])
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const getStartingPrice = (facility) => {
    const candidates = []
    if (facility.pricingTiers?.length) {
      facility.pricingTiers.forEach((t) => {
        if (t.price) candidates.push(t.price)
      })
    }
    if (facility.dayPassPrice) candidates.push(facility.dayPassPrice)
    if (facility.ticketPricing?.length) {
      facility.ticketPricing.forEach((t) => {
        if (t.price) candidates.push(t.price)
      })
    }
    return candidates.length ? Math.min(...candidates) : null
  }

  return (
    <section className="tp-section tp-section-alt">
      <div className="tp-container">

        <div className="section-header">
          <p className="tp-eyebrow">{eyebrow}</p>
          <h2 className="tp-h2">{heading}</h2>
          <p className="tp-lead tp-mt-3">{intro}</p>
        </div>

        {isLoading ? (
          <div className="showcase-loading">
            {[1, 2, 3].map((i) => (
              <div key={i} className="showcase-skeleton" />
            ))}
          </div>
        ) : facilities.length > 0 ? (
          <div className="showcase-grid">
            {facilities.slice(0, 6).map((facility) => {
              const meta  = FACILITY_META[facility.type] ?? { label: facility.type, color: '#6b7280' }
              const price = getStartingPrice(facility)

              return (
                <Link
                  key={facility._id}
                  to={`/facilities/${facility._id}`}
                  className="showcase-card"
                >
                  <div className="showcase-card-image">
                    {facility.images?.[0] ? (
                      <img src={facility.images[0]} alt={facility.name} />
                    ) : (
                      <div
                        className="showcase-card-image-fallback"
                        style={{ background: meta.color }}
                      >
                        {meta.label.charAt(0)}
                      </div>
                    )}
                    <span className="showcase-card-badge" style={{ color: meta.color }}>
                      {meta.label}
                    </span>
                  </div>

                  <div className="showcase-card-body">
                    <h3 className="tp-h4 showcase-card-title">{facility.name}</h3>
                    <p className="tp-text-sm tp-text-muted showcase-card-desc">
                      {facility.description?.slice(0, 90) ?? 'Professional facility for training and play.'}
                      {facility.description?.length > 90 ? '...' : ''}
                    </p>

                    <div className="showcase-card-footer">
                      {price !== null && (
                        <span className="showcase-card-price">
                          From Rs. {price.toLocaleString()}
                        </span>
                      )}
                      <span className="showcase-card-cta">
                        View details
                        <ArrowRightIcon />
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="showcase-empty">
            <p className="tp-text-muted">
              Facilities will appear here once they are added.
            </p>
          </div>
        )}

        {facilities.length > 6 && (
          <div className="tp-text-center tp-mt-8">
            <Link to="/facilities" className="tp-btn tp-btn-secondary">
              View all facilities
              <span className="tp-btn-arrow"><ArrowRightIcon /></span>
            </Link>
          </div>
        )}

      </div>
    </section>
  )
}

export default FacilitiesShowcase