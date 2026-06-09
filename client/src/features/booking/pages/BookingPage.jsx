import { useState, useEffect }   from 'react'
import DashboardShell            from '../../../components/layout/DashboardShell'
import axiosInstance             from '../../../services/axiosInstance'
import FutsalBookingForm         from '../components/FutsalBookingForm'
import SwimmingBookingForm       from '../components/SwimmingBookingForm'
import GymMembershipForm         from '../components/GymMembershipForm'
import {
  FutsalIcon, SwimmingIcon, GymIcon,
  CardioIcon, ZumbaIcon, CalendarIcon,
} from '../components/BookingIcons'
import '../booking.styles.css'
import '../booking.forms.css'

// ─── Tab Config ───────────────────────────────────────────────────────────────

const FACILITY_TABS = [
  { type: 'futsal',   label: 'Futsal',   Icon: FutsalIcon   },
  { type: 'swimming', label: 'Swimming', Icon: SwimmingIcon },
  { type: 'gym',      label: 'Gym',      Icon: GymIcon      },
  { type: 'cardio',   label: 'Cardio',   Icon: CardioIcon   },
  { type: 'zumba',    label: 'Zumba',    Icon: ZumbaIcon    },
]

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const BookingSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {/* Tab bar skeleton */}
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
      {[100, 90, 70, 80, 70].map((w, i) => (
        <div
          key={i}
          style={{
            width         : w,
            height        : 44,
            borderRadius  : 10,
            background    : 'linear-gradient(90deg,#f5f5f5 25%,#fafafa 50%,#f5f5f5 75%)',
            backgroundSize: '800px 100%',
            animation     : `bk-shimmer 1.4s ease-in-out ${i * 80}ms infinite`,
          }}
        />
      ))}
    </div>
    {/* Form card skeleton */}
    <div
      style={{
        height        : 500,
        borderRadius  : 16,
        background    : 'linear-gradient(90deg,#f5f5f5 25%,#fafafa 50%,#f5f5f5 75%)',
        backgroundSize: '800px 100%',
        animation     : 'bk-shimmer 1.4s ease-in-out infinite',
      }}
    />
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const BookingPage = () => {
  const [facilities, setFacilities] = useState([])
  const [activeType, setActiveType] = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const res  = await axiosInstance.get('/facilities')
        const data = res.data?.data

        let list = []
        if (Array.isArray(data))             list = data
        else if (Array.isArray(data?.facilities)) list = data.facilities
        else if (Array.isArray(data?.items)) list = data.items

        setFacilities(list)

        // Auto-select first available type
        const first = FACILITY_TABS.find((t) =>
          list.some((f) => f.type === t.type)
        )?.type
        setActiveType(first ?? null)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load facilities')
      } finally {
        setLoading(false)
      }
    }
    fetchFacilities()
  }, [])

  // Facility for the active tab
  const facilityForType = facilities.find((f) => f.type === activeType)

  // Tab list with availability flag
  const tabs = FACILITY_TABS.map((t) => ({
    ...t,
    available: facilities.some((f) => f.type === t.type),
  }))

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="bk-page">

          {/* ── Header ── */}
          <div className="bk-header">
            <div className="bk-header-left">
              <span className="bk-eyebrow">Member</span>
              <h1 className="bk-title">Book a Facility</h1>
              <p className="bk-subtitle">
                Choose a facility type and complete your booking
              </p>
            </div>
          </div>

          {/* ── Content ── */}
          {loading ? (
            <BookingSkeleton />
          ) : error ? (
            <div
              style={{
                padding     : '20px 24px',
                background  : '#fef2f2',
                border      : '1px solid #fecaca',
                borderRadius: 12,
                color       : '#dc2626',
                fontSize    : 13,
                fontWeight  : 500,
              }}
            >
              {error}
            </div>
          ) : (
            <>
              {/* ── Facility Tab Bar ── */}
              <div className="bk-facility-tabs">
                {tabs.map(({ type, label, Icon, available }) => (
                  <button
                    key={type}
                    type="button"
                    className={[
                      'bk-facility-tab',
                      activeType === type  ? 'active'   : '',
                      !available           ? 'disabled'  : '',
                    ].join(' ').trim()}
                    onClick={() => available && setActiveType(type)}
                    disabled={!available}
                    title={!available ? `${label} not available` : label}
                  >
                    <div className="bk-facility-tab-icon">
                      <Icon />
                    </div>
                    <span className="bk-facility-tab-label">{label}</span>
                    {!available && (
                      <span className="bk-facility-tab-na">N/A</span>
                    )}
                  </button>
                ))}
              </div>

              {/* ── Form Area ── */}
              {!facilityForType ? (
                <div className="bk-empty">
                  <div className="bk-empty-icon"><CalendarIcon /></div>
                  <div className="bk-empty-title">Facility not available</div>
                  <div className="bk-empty-desc">
                    This facility type hasn't been configured for your center yet.
                  </div>
                </div>
              ) : (
                <div className="bk-form-area">
                  {facilityForType.type === 'futsal' && (
                    <FutsalBookingForm facility={facilityForType} />
                  )}
                  {facilityForType.type === 'swimming' && (
                    <SwimmingBookingForm facility={facilityForType} />
                  )}
                  {['gym', 'cardio', 'zumba'].includes(facilityForType.type) && (
                    <GymMembershipForm facility={facilityForType} />
                  )}
                </div>
              )}
            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default BookingPage