import { useState, useEffect }  from 'react'
import { useParams, Link }      from 'react-router-dom'
import DashboardShell           from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import {
  getFacilityIcon,
  ArrowLeftIcon, ArrowRightIcon,
  CapacityIcon, ClockIcon, CalendarIcon, PricingIcon,
} from '../components/FacilityIcons.jsx'
import '../facility.styles.css'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const DetailSkeleton = () => (
  <div style={{ padding: '32px', maxWidth: 900, margin: '0 auto' }}>
    <div className="f-skeleton" style={{ width: 120, height: 14, marginBottom: 24, borderRadius: 7 }} />
    <div className="facility-detail-hero">
      <div className="f-skeleton" style={{ aspectRatio: '4/3', borderRadius: 12, width: '100%' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="f-skeleton" style={{ width: 80, height: 24, borderRadius: 100 }} />
        <div className="f-skeleton" style={{ width: '70%', height: 28 }} />
        <div className="f-skeleton" style={{ width: '100%', height: 13 }} />
        <div className="f-skeleton" style={{ width: '85%', height: 13 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          {[0,1,2,3].map((i) => (
            <div key={i} className="f-skeleton" style={{ height: 56 }} />
          ))}
        </div>
        <div className="f-skeleton" style={{ width: '100%', height: 48, borderRadius: 10 }} />
      </div>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const FacilityDetail = () => {
  const { id }              = useParams()
  const [facility, setFacility] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [imgIndex, setImgIndex]   = useState(0)

  useEffect(() => {
    const fetchFacility = async () => {
      try {
        const res = await axiosInstance.get(`/facilities/${id}`)
        setFacility(res.data?.data)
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
        <DetailSkeleton />
      </DashboardShell>
    )
  }

  if (!facility) {
    return (
      <DashboardShell>
        <div style={{ padding: '32px' }}>
          <div className="f-empty-state">
            <div className="f-empty-icon">
              <CapacityIcon />
            </div>
            <div className="f-empty-title">Facility not found</div>
            <div className="f-empty-desc">
              This facility may have been removed or is unavailable.
            </div>
            <Link
              to="/member/facilities"
              className="f-btn f-btn-ghost"
              style={{ marginTop: 16, height: 36 }}
            >
              <ArrowLeftIcon />
              Back to Facilities
            </Link>
          </div>
        </div>
      </DashboardShell>
    )
  }

  const Icon   = getFacilityIcon(facility.type)
  const images = facility.images ?? []
  const slotMin = facility.slotDurationMinutes
    ?? facility.sessionDurationMinutes
    ?? 60

  return (
    <DashboardShell>
      <div className="facility-detail-wrap" style={{ padding: '32px', maxWidth: 900, margin: '0 auto' }}>

        {/* ── Back ── */}
        <Link to="/member/facilities" className="facility-detail-back">
          <ArrowLeftIcon />
          All Facilities
        </Link>

        {/* ── Hero Grid ── */}
        <div className="facility-detail-hero">

          {/* Image */}
          <div className="facility-detail-image">
            {images.length > 0 ? (
              <img
                src={images[imgIndex]}
                alt={facility.name}
                loading="lazy"
              />
            ) : (
              <Icon />
            )}
          </div>

          {/* Info */}
          <div className="facility-detail-info">
            <span className="facility-detail-type-badge">
              <Icon />
              {facility.type}
            </span>

            <h1 className="facility-detail-title">{facility.name}</h1>

            {facility.description && (
              <p className="facility-detail-desc">{facility.description}</p>
            )}

            {/* Info Grid */}
            <div className="facility-info-grid">
              <div className="facility-info-item">
                <span className="facility-info-label">Capacity</span>
                <span className="facility-info-value">{facility.capacity} people</span>
              </div>
              <div className="facility-info-item">
                <span className="facility-info-label">Slot Duration</span>
                <span className="facility-info-value">{slotMin} min</span>
              </div>
              <div className="facility-info-item">
                <span className="facility-info-label">Book in Advance</span>
                <span className="facility-info-value">
                  Up to {facility.advanceBookingDays ?? 7} days
                </span>
              </div>
              <div className="facility-info-item">
                <span className="facility-info-label">Cancellation</span>
                <span className="facility-info-value">
                  {facility.cancellationHours ?? 2}h before
                </span>
              </div>
            </div>

            {/* Book CTA */}
            <Link
              to={`/member/book?facility=${facility._id}`}
              className="facility-book-cta"
            >
              Book Now
              <ArrowRightIcon />
            </Link>
          </div>
        </div>

        {/* ── Pricing Section ── */}
        {(facility.pricingTiers?.length > 0 ||
          facility.dayPassPrice ||
          facility.ticketPricing?.length > 0) && (
          <div className="facility-pricing-section" style={{ marginBottom: 24 }}>
            <div className="facility-pricing-header">
              <span className="facility-pricing-title">Pricing</span>
            </div>

            {/* Slot pricing tiers */}
            {facility.pricingTiers?.length > 0 && (
              <div className="facility-pricing-grid">
                {facility.pricingTiers.map((tier, i) => (
                  <div key={i} className="facility-pricing-cell">
                    <span className="pricing-cell-label">{tier.label || 'Standard'}</span>
                    {tier.from && tier.to && (
                      <span className="pricing-cell-time">
                        {tier.from} – {tier.to}
                      </span>
                    )}
                    <span className="pricing-cell-price">
                      Rs. {(tier.price).toLocaleString()}
                    </span>
                    <span className="pricing-cell-unit">per slot</span>
                  </div>
                ))}
              </div>
            )}

            {/* Day pass */}
            {facility.dayPassPrice && (
              <div className="facility-pricing-grid">
                <div className="facility-pricing-cell">
                  <span className="pricing-cell-label">Day Pass</span>
                  <span className="pricing-cell-price">
                    Rs. {facility.dayPassPrice.toLocaleString()}
                  </span>
                  <span className="pricing-cell-unit">unlimited access</span>
                </div>
              </div>
            )}

            {/* Ticket pricing (swimming) */}
            {facility.ticketPricing?.length > 0 && (
              <div className="facility-pricing-grid">
                {facility.ticketPricing.map((ticket, i) => (
                  <div key={i} className="facility-pricing-cell">
                    <span className="pricing-cell-label">{ticket.category}</span>
                    <span className="pricing-cell-price">
                      Rs. {ticket.price.toLocaleString()}
                    </span>
                    <span className="pricing-cell-unit">per entry</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Bottom Book CTA ── */}
        <Link
          to={`/member/book?facility=${facility._id}`}
          className="facility-book-cta"
        >
          Book {facility.name}
          <ArrowRightIcon />
        </Link>

      </div>
    </DashboardShell>
  )
}

export default FacilityDetail