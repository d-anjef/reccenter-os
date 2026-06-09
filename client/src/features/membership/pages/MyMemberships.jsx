import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import { getMyMembershipsApi } from '../services/membership.api'
import {
  PlusIcon, TagIcon, ClockIcon,
  AlertIcon, ArrowRightIcon, getFacilityIcon,
} from '../components/MembershipIcons.jsx'
import '../membership.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_META = {
  active   : { label: 'Active',    cls: 'mem-st-active'    },
  pending  : { label: 'Pending',   cls: 'mem-st-pending'   },
  expired  : { label: 'Expired',   cls: 'mem-st-expired'   },
  cancelled: { label: 'Cancelled', cls: 'mem-st-cancelled' },
}

const FACILITY_LABELS = {
  futsal  : 'Futsal',
  gym     : 'Gym',
  swimming: 'Swimming',
  cardio  : 'Cardio',
  zumba   : 'Zumba',
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const CardSkeleton = () => (
  <div
    style={{
      height        : 240,
      borderRadius  : 16,
      background    : 'linear-gradient(90deg,#f5f5f5 25%,#fafafa 50%,#f5f5f5 75%)',
      backgroundSize: '800px 100%',
      animation     : 'mem-shimmer 1.4s ease-in-out infinite',
    }}
  />
)

// ─── Membership Card ──────────────────────────────────────────────────────────

const MembershipCard = ({ membership: m }) => {
  const meta          = STATUS_META[m.status] ?? { label: m.status, cls: '' }
  const isExpiring    = m.daysRemaining != null && m.daysRemaining <= 7 && m.status === 'active'
  const facilityLabels = (m.facilityTypes ?? [])
    .map((t) => FACILITY_LABELS[t] ?? t)
    .join(' + ')

  return (
    <div className={`mm-card${isExpiring ? ' is-expiring' : ''}`}>

      {/* Top row — icons + status */}
      <div className="mm-card-top">
        <div className="mm-card-icons">
          {(m.facilityTypes ?? []).map((t) => {
            const Icon = getFacilityIcon(t)
            return (
              <div key={t} className="mm-card-icon" title={FACILITY_LABELS[t]}>
                <Icon />
              </div>
            )
          })}
        </div>
        <span className={`mem-status ${meta.cls}`}>{meta.label}</span>
      </div>

      {/* Plan name */}
      <h3 className="mm-card-name">{m.planName}</h3>

      {/* Facilities */}
      {facilityLabels && (
        <div className="mm-card-facilities">{facilityLabels}</div>
      )}

      {/* Date range */}
      <div className="mm-card-dates">
        <div className="mm-card-date-row">
          <span>From</span>
          <strong>{fmtDate(m.startDate)}</strong>
        </div>
        <div className="mm-card-date-row">
          <span>Until</span>
          <strong>{fmtDate(m.expiryDate)}</strong>
        </div>
      </div>

      {/* Countdown */}
      {m.daysRemaining != null && m.daysRemaining > 0 && (
        <div className={`mm-card-countdown${isExpiring ? ' is-warning' : ''}`}>
          {isExpiring ? <AlertIcon /> : <ClockIcon />}
          <strong>{m.daysRemaining}</strong>
          {' '}day{m.daysRemaining === 1 ? '' : 's'} remaining
        </div>
      )}

      {/* Amount */}
      <div className="mm-card-amount">
        <span>Amount paid</span>
        <strong>Rs {(m.amountPaid ?? 0).toLocaleString()}</strong>
      </div>

      {/* Pending note */}
      {m.status === 'pending' && (
        <div className="mm-card-note">
          <AlertIcon />
          Awaiting payment confirmation
        </div>
      )}

      {/* Renew CTA */}
      {isExpiring && (
        <Link to="/member/plans" className="mm-renew-btn">
          Renew Now
          <ArrowRightIcon />
        </Link>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TABS = [
  { value: 'active',    label: 'Active'    },
  { value: 'pending',   label: 'Pending'   },
  { value: 'expired',   label: 'Expired'   },
  { value: 'cancelled', label: 'Cancelled' },
]

const MyMemberships = () => {
  const [data, setData]   = useState({ active: [], pending: [], expired: [], cancelled: [] })
  const [loading, setLoading] = useState(true)
  const [tab, setTab]     = useState('active')

  useEffect(() => {
    getMyMembershipsApi()
      .then((res) => setData(res.data?.data ?? { active: [], pending: [], expired: [], cancelled: [] }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const list = data[tab] ?? []

  return (
    <DashboardShell>
      <div className="mem-root">
        <div className="mm-page">

          {/* ── Header ── */}
          <div className="mm-header">
            <div>
              <h1 className="mm-title">My Memberships</h1>
              <p className="mm-subtitle">
                {data.active?.length > 0
                  ? `${data.active.length} active membership${data.active.length > 1 ? 's' : ''}`
                  : 'Manage your gym, cardio & zumba access'
                }
              </p>
            </div>
            <Link to="/member/plans" className="mm-cta-btn">
              <PlusIcon />
              Get Membership
            </Link>
          </div>

          {/* ── Tabs ── */}
          <div className="mm-tabs">
            {TABS.map((t) => {
              const count = data[t.value]?.length ?? 0
              return (
                <button
                  key={t.value}
                  className={`mm-tab${tab === t.value ? ' is-active' : ''}`}
                  onClick={() => setTab(t.value)}
                >
                  {t.label}
                  {count > 0 && (
                    <span className="mm-tab-count">{count}</span>
                  )}
                </button>
              )
            })}
          </div>

          {/* ── Content ── */}
          {loading ? (
            <div className="mm-skeleton">
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : list.length === 0 ? (
            <div className="mem-empty">
              <div className="mem-empty-icon"><TagIcon /></div>
              <div className="mem-empty-title">
                No {tab} memberships
              </div>
              <div className="mem-empty-desc">
                {tab === 'active'
                  ? "You don't have an active membership. Get one to access gym, cardio, or zumba!"
                  : `No ${tab} memberships to show.`
                }
              </div>
              {tab === 'active' && (
                <Link
                  to="/member/plans"
                  className="mm-cta-btn"
                  style={{ marginTop: 12 }}
                >
                  Browse Plans
                </Link>
              )}
            </div>
          ) : (
            <div className="mm-grid">
              {list.map((m) => (
                <MembershipCard key={m._id} membership={m} />
              ))}
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MyMemberships