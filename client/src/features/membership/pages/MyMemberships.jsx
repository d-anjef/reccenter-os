import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getMyMembershipsApi } from '../services/membership.api'
import './membership.styles.css'

const FACILITY_ICONS = { gym: '💪', cardio: '🏃', zumba: '💃' }
const FACILITY_LABELS = { gym: 'Gym', cardio: 'Cardio', zumba: 'Zumba' }

const STATUS_META = {
  active:    { label: '✓ Active',     cls: 'mm-st-active'    },
  pending:   { label: '⏳ Pending',    cls: 'mm-st-pending'   },
  expired:   { label: '⊘ Expired',    cls: 'mm-st-expired'   },
  cancelled: { label: '✕ Cancelled',  cls: 'mm-st-cancelled' },
}

const MyMemberships = () => {
  const [data, setData] = useState({ active: [], pending: [], expired: [], cancelled: [] })
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('active')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await getMyMembershipsApi()
        setData(res.data?.data || { active: [], pending: [], expired: [], cancelled: [] })
      } catch {
        setData({ active: [], pending: [], expired: [], cancelled: [] })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const tabs = [
    { value: 'active', label: 'Active', count: data.active?.length || 0 },
    { value: 'pending', label: 'Pending', count: data.pending?.length || 0 },
    { value: 'expired', label: 'Expired', count: data.expired?.length || 0 },
    { value: 'cancelled', label: 'Cancelled', count: data.cancelled?.length || 0 },
  ]

  const list = data[tab] || []

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

  return (
    <DashboardShell>
      <div className="mm-page">
        {/* Header */}
        <div className="mm-header">
          <div>
            <h1 className="mm-title">My Memberships</h1>
            <p className="mm-subtitle">
              {data.active?.length > 0
                ? `${data.active.length} active membership${data.active.length === 1 ? '' : 's'}`
                : 'Manage your gym, cardio & zumba memberships'}
            </p>
          </div>
          <Link to="/member/book" className="mm-cta-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Get New Membership
          </Link>
        </div>

        {/* Tabs */}
        <div className="mm-tabs">
          {tabs.map((t) => (
            <button
              key={t.value}
              className={`mm-tab ${tab === t.value ? 'is-active' : ''}`}
              onClick={() => setTab(t.value)}
            >
              {t.label}
              {t.count > 0 && <span className="mm-tab-count">{t.count}</span>}
            </button>
          ))}
        </div>

        {/* Body */}
        {loading ? (
          <div className="mm-skeleton">
            {[1, 2].map((i) => <div key={i} className="mm-skel-card" />)}
          </div>
        ) : list.length === 0 ? (
          <div className="mm-empty">
            <div className="mm-empty-icon">🎟️</div>
            <h3>No {tab} memberships</h3>
            <p>
              {tab === 'active'
                ? "You don't have an active membership yet. Get one to access gym, cardio, or zumba!"
                : `No ${tab} memberships to show`}
            </p>
            {tab === 'active' && (
              <Link to="/member/book" className="mm-cta-btn">
                Browse plans
              </Link>
            )}
          </div>
        ) : (
          <div className="mm-grid">
            {list.map((m) => {
              const meta = STATUS_META[m.status] || { label: m.status, cls: '' }
              const isExpiringSoon = m.daysRemaining && m.daysRemaining <= 7

              return (
                <div key={m._id} className={`mm-card ${isExpiringSoon ? 'is-expiring' : ''}`}>
                  <div className="mm-card-top">
                    <div className="mm-card-icons">
                      {(m.facilityTypes || []).map((t) => (
                        <div key={t} className="mm-card-icon" title={FACILITY_LABELS[t]}>
                          {FACILITY_ICONS[t] || '🏟️'}
                        </div>
                      ))}
                    </div>
                    <span className={`mm-card-status ${meta.cls}`}>{meta.label}</span>
                  </div>

                  <h3 className="mm-card-name">{m.planName}</h3>

                  <div className="mm-card-facilities">
                    {(m.facilityTypes || []).map((t) => FACILITY_LABELS[t]).join(' + ')}
                  </div>

                  <div className="mm-card-dates">
                    <div className="mm-card-date-row">
                      <span>From</span>
                      <strong>{formatDate(m.startDate)}</strong>
                    </div>
                    <div className="mm-card-date-row">
                      <span>Until</span>
                      <strong>{formatDate(m.expiryDate)}</strong>
                    </div>
                  </div>

                  {m.daysRemaining !== undefined && m.daysRemaining > 0 && (
                    <div className={`mm-card-countdown ${isExpiringSoon ? 'is-warning' : ''}`}>
                      {isExpiringSoon ? '⚠️ ' : '⏳ '}
                      <strong>{m.daysRemaining}</strong> day{m.daysRemaining === 1 ? '' : 's'} remaining
                    </div>
                  )}

                  <div className="mm-card-amount">
                    <span>Amount paid</span>
                    <strong>Rs {(m.amountPaid || 0).toLocaleString()}</strong>
                  </div>

                  {m.status === 'pending' && (
                    <div className="mm-card-note">
                      ⚠️ Awaiting payment confirmation
                    </div>
                  )}

                  {isExpiringSoon && m.status === 'active' && (
                    <Link to="/member/book" className="mm-renew-btn">
                      Renew Now →
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default MyMemberships