import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance           from '../../../services/axiosInstance'
import {
  getFacilityIcon, AllFacilitiesIcon,
  FutsalIcon, GymIcon, SwimmingIcon, CardioIcon, ZumbaIcon,
  CapacityIcon, ClockIcon, ArrowRightIcon,
} from '../components/FacilityIcons.jsx'
import '../facility.styles.css'

// ─── Filter Config ────────────────────────────────────────────────────────────

const FILTERS = [
  { value: '',         label: 'All',      Icon: AllFacilitiesIcon },
  { value: 'futsal',   label: 'Futsal',   Icon: FutsalIcon   },
  { value: 'gym',      label: 'Gym',      Icon: GymIcon      },
  { value: 'swimming', label: 'Swimming', Icon: SwimmingIcon },
  { value: 'cardio',   label: 'Cardio',   Icon: CardioIcon   },
  { value: 'zumba',    label: 'Zumba',    Icon: ZumbaIcon    },
]

// ─── Price Helper ─────────────────────────────────────────────────────────────

const getDisplayPrice = (facility) => {
  if (facility.pricingTiers?.length)   return `Rs. ${facility.pricingTiers[0].price}`
  if (facility.dayPassPrice)           return `Rs. ${facility.dayPassPrice}`
  if (facility.ticketPricing?.length)  return `From Rs. ${facility.ticketPricing[0].price}`
  return null
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────

const FacilityCardSkeleton = () => (
  <div className="facility-card" style={{ pointerEvents: 'none' }}>
    <div className="facility-card-image" style={{ aspectRatio: '16/9' }}>
      <div className="f-skeleton" style={{ width: '100%', height: '100%', borderRadius: 0 }} />
    </div>
    <div className="facility-card-body">
      <div className="f-skeleton" style={{ width: '65%', height: 15, marginBottom: 8 }} />
      <div className="f-skeleton" style={{ width: '90%', height: 11 }} />
      <div className="f-skeleton" style={{ width: '75%', height: 11 }} />
      <div className="facility-card-meta" style={{ marginTop: 8 }}>
        <div className="f-skeleton" style={{ width: 70,  height: 11 }} />
        <div className="f-skeleton" style={{ width: 60,  height: 11 }} />
        <div className="f-skeleton" style={{ width: 50,  height: 11, marginLeft: 'auto' }} />
      </div>
    </div>
  </div>
)

// ─── Facility Card ────────────────────────────────────────────────────────────

const FacilityCard = ({ facility }) => {
  const Icon  = getFacilityIcon(facility.type)
  const price = getDisplayPrice(facility)

  return (
    <Link
      to={`/member/facilities/${facility._id}`}
      className="facility-card"
    >
      {/* Image */}
      <div className="facility-card-image">
        {facility.images?.[0] ? (
          <img src={facility.images[0]} alt={facility.name} loading="lazy" />
        ) : (
          <div className="facility-card-image-placeholder">
            <Icon />
          </div>
        )}
        <span className="facility-type-badge">{facility.type}</span>
      </div>

      {/* Body */}
      <div className="facility-card-body">
        <div className="facility-card-name">{facility.name}</div>
        <div className="facility-card-desc">
          {facility.description || `Book your ${facility.type} session at this facility.`}
        </div>

        <div className="facility-card-meta">
          <span className="facility-card-meta-item">
            <CapacityIcon />
            {facility.capacity} capacity
          </span>
          <span className="facility-card-meta-item">
            <ClockIcon />
            {facility.slotDurationMinutes ?? facility.sessionDurationMinutes ?? 60}min
          </span>
          {price && (
            <span className="facility-card-price">{price}</span>
          )}
        </div>
      </div>

      {/* Hover CTA */}
      <div className="facility-card-cta">
        <span>Book Now</span>
        <ArrowRightIcon />
      </div>
    </Link>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const FacilitiesPage = () => {
  const [facilities, setFacilities] = useState([])
  const [isLoading, setIsLoading]   = useState(true)
  const [filter, setFilter]         = useState('')

  useEffect(() => {
    setIsLoading(true)
    const fetchFacilities = async () => {
      try {
        const params = { limit: 50 }
        if (filter) params.type = filter
        const res = await axiosInstance.get('/facilities', { params })
        setFacilities(res.data?.data?.facilities ?? [])
      } catch {
        setFacilities([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchFacilities()
  }, [filter])

  const activeFilter = FILTERS.find((f) => f.value === filter)

  return (
    <DashboardShell>
      <div style={{ padding: '32px', maxWidth: 1400, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div className="facility-page-header">
          <div className="facility-page-title-group">
            <span className="facility-page-eyebrow">Browse</span>
            <h1 className="facility-page-title">Facilities</h1>
            {!isLoading && (
              <p className="facility-page-subtitle">
                {facilities.length} {filter || 'total'} facilit{facilities.length === 1 ? 'y' : 'ies'} available
              </p>
            )}
          </div>
        </div>

        {/* ── Filter Bar ── */}
        <div className="facility-filter-bar">
          {FILTERS.map(({ value, label, Icon }) => (
            <button
              key={value}
              className={`facility-filter-btn${filter === value ? ' active' : ''}`}
              onClick={() => setFilter(value)}
            >
              <Icon />
              {label}
            </button>
          ))}
        </div>

        {/* ── Grid ── */}
        {isLoading ? (
          <div className="facility-cards">
            {Array.from({ length: 6 }).map((_, i) => (
              <FacilityCardSkeleton key={i} />
            ))}
          </div>
        ) : facilities.length > 0 ? (
          <div className="facility-cards">
            {facilities.map((facility) => (
              <FacilityCard key={facility._id} facility={facility} />
            ))}
          </div>
        ) : (
          <div className="f-empty-state">
            <div className="f-empty-icon">
              {activeFilter && <activeFilter.Icon />}
            </div>
            <div className="f-empty-title">No facilities found</div>
            <div className="f-empty-desc">
              {filter
                ? `No ${filter} facilities are available right now.`
                : 'No facilities have been set up yet.'
              }
            </div>
            {filter && (
              <button
                className="f-btn f-btn-ghost"
                onClick={() => setFilter('')}
                style={{ marginTop: 16, height: 36 }}
              >
                View All Facilities
              </button>
            )}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default FacilitiesPage