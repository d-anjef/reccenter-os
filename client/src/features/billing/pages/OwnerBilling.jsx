import { useEffect, useState, useCallback } from 'react'
import DashboardShell        from '../../../components/layout/DashboardShell'
import { subscriptionApi }   from '../services/subscription.api'
import { upgradeRequestApi } from '../services/upgradeRequest.api'
import DomainSetup           from '../components/DomainSetup'
import UpgradePlanModal      from '../components/UpgradePlanModal'
import UpgradeRequestsList   from '../components/UpgradeRequestsList'
import { useAuth }           from '../../../context/AuthContext'
import {
  AlertIcon, InfoIcon, CheckCircleIcon,
  XCircleIcon, ArrowUpIcon, ReceiptIcon,
  DownloadIcon, ClockIcon, CheckSmallIcon,
} from '../components/BillingIcons'
import '../billing.styles.css'

// ─── Config ───────────────────────────────────────────────────

const PLAN_PRICES = {
  trial     : 0,
  basic     : 3000,
  pro       : 7000,
  enterprise: 15000,
}

const PLAN_FEATURES = {
  trial: [
    { label: '2 Facilities',     included: true  },
    { label: '3 Staff members',  included: true  },
    { label: 'Analytics',        included: false },
    { label: 'Custom Domain',    included: false },
    { label: 'Priority Support', included: false },
  ],
  basic: [
    { label: '3 Facilities',     included: true  },
    { label: '5 Staff members',  included: true  },
    { label: 'Analytics',        included: false },
    { label: 'Custom Domain',    included: false },
    { label: 'Priority Support', included: false },
  ],
  pro: [
    { label: '10 Facilities',    included: true },
    { label: '15 Staff members', included: true },
    { label: 'Analytics',        included: true },
    { label: 'Custom Domain',    included: true },
    { label: 'Priority Support', included: true },
  ],
  enterprise: [
    { label: 'Unlimited Facilities', included: true },
    { label: 'Unlimited Staff',      included: true },
    { label: 'Analytics',            included: true },
    { label: 'Custom Domain',        included: true },
    { label: 'Dedicated Support',    included: true },
  ],
}

const STATUS_CLASS = {
  trialing : 'b-status-trialing',
  active   : 'b-status-active',
  overdue  : 'b-status-overdue',
  suspended: 'b-status-suspended',
  cancelled: 'b-status-cancelled',
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-NP', {
    year: 'numeric', month: 'long', day: 'numeric',
  }) : '—'

// ─── Alert ────────────────────────────────────────────────────

const BillingAlert = ({ type, icon: Icon, title, desc, children }) => (
  <div className={`billing-alert ${type}`}>
    <div className="billing-alert-icon"><Icon /></div>
    <div className="billing-alert-body">
      {title    && <div className="billing-alert-title">{title}</div>}
      {desc     && <div className="billing-alert-desc">{desc}</div>}
      {children}
    </div>
  </div>
)

// ─── Skeleton ─────────────────────────────────────────────────

const BillingSkeleton = () => (
  <div className="billing-page">
    <div className="billing-header">
      <div className="billing-header-left">
        <div className="b-skeleton" style={{ width: 80,  height: 11 }} />
        <div className="b-skeleton" style={{ width: 200, height: 26, marginTop: 6 }} />
      </div>
    </div>
    <div className="billing-plan-card">
      <div className="billing-plan-top">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="b-skeleton" style={{ width: 160, height: 24 }} />
          <div className="b-skeleton" style={{ width: 80,  height: 20, borderRadius: 100 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end' }}>
          <div className="b-skeleton" style={{ width: 120, height: 32 }} />
          <div className="b-skeleton" style={{ width: 60,  height: 13 }} />
        </div>
      </div>
      <div className="billing-plan-features">
        {[0,1,2,3].map((i) => (
          <div key={i} className="billing-feature-cell">
            <div className="b-skeleton" style={{ width: 14, height: 14, borderRadius: 4 }} />
            <div className="b-skeleton" style={{ width: `${60 + (i % 2) * 30}%`, height: 13 }} />
          </div>
        ))}
      </div>
    </div>
  </div>
)

// ─── Invoice Badge ─────────────────────────────────────────────

const InvBadge = ({ status }) => {
  const cls = {
    paid   : 'b-inv-paid',
    pending: 'b-inv-pending',
    overdue: 'b-inv-overdue',
  }[status] ?? 'b-inv-pending'
  return <span className={`b-inv-badge ${cls}`}>{status}</span>
}

// ─── Main Component ───────────────────────────────────────────

export default function OwnerBilling() {
  const [sub,         setSub]         = useState(null)
  const [requests,    setRequests]    = useState([])
  const [loading,     setLoading]     = useState(true)
  const [error,       setError]       = useState(null)
  const [showUpgrade, setShowUpgrade] = useState(false)

  const { refreshUser } = useAuth()

  // ── Load data (NO refreshUser here — only on upgrade success) ──
  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [subData, reqData] = await Promise.all([
        subscriptionApi.getMine(),
        upgradeRequestApi.getMine().catch(() => []),
      ])
      setSub(subData)
      setRequests(Array.isArray(reqData) ? reqData : [])
      setError(null)
    } catch (err) {
      console.error('[Billing] loadData failed:', err)
      setError(err?.response?.data?.message || 'Failed to load billing info.')
    } finally {
      setLoading(false)
    }
  }, []) // ← no refreshUser dep here

  // ── Single useEffect ──
  useEffect(() => { loadData() }, [loadData])

  // ── Handle upgrade success ──
  const handleUpgradeSuccess = useCallback(async () => {
    setShowUpgrade(false)
    await Promise.all([
      loadData(),
      refreshUser(), // ← only called after a real upgrade
    ])
  }, [loadData, refreshUser])

  // ── Loading ──
  if (loading) {
    return (
      <DashboardShell>
        <div className="billing-root">
          <BillingSkeleton />
        </div>
      </DashboardShell>
    )
  }

  // ── Error ──
  if (error) {
    return (
      <DashboardShell>
        <div className="billing-root">
          <div className="billing-page">
            <div className="billing-header">
              <div className="billing-header-left">
                <span className="billing-eyebrow">Account</span>
                <h1 className="billing-title">Billing & Subscription</h1>
              </div>
            </div>
            <BillingAlert
              type="danger"
              icon={XCircleIcon}
              title="Failed to load"
              desc={error}
            />
            <button
              className="b-btn b-btn-ghost"
              onClick={loadData}
              style={{ marginTop: 12 }}
            >
              Try again
            </button>
          </div>
        </div>
      </DashboardShell>
    )
  }

  // ── No subscription ──
  if (!sub) {
    return (
      <DashboardShell>
        <div className="billing-root">
          <div className="billing-page">
            <div className="billing-header">
              <div className="billing-header-left">
                <span className="billing-eyebrow">Account</span>
                <h1 className="billing-title">Billing & Subscription</h1>
              </div>
            </div>
            <BillingAlert type="warning" icon={AlertIcon} title="No subscription found">
              <span className="billing-alert-desc">
                Contact{' '}
                <a
                  href="mailto:support@reccenter.app"
                  style={{ color: 'inherit', fontWeight: 600 }}
                >
                  support@reccenter.app
                </a>{' '}
                to get started.
              </span>
            </BillingAlert>
          </div>
        </div>
      </DashboardShell>
    )
  }

  // ── Derived values ──
  const planKey     = sub.plan || 'trial'
  const price       = PLAN_PRICES[planKey] ?? 0
  const features    = PLAN_FEATURES[planKey] ?? PLAN_FEATURES.trial
  const hasPending  = requests.some((r) => r.status === 'pending')
  const canUpgrade  = planKey !== 'enterprise' && !hasPending
  const statusClass = STATUS_CLASS[sub.status] ?? ''

  return (
    <DashboardShell>
      <div className="billing-root">
        <div className="billing-page">

          {/* ── Header ── */}
          <div className="billing-header">
            <div className="billing-header-left">
              <span className="billing-eyebrow">Account</span>
              <h1 className="billing-title">Billing & Subscription</h1>
              <p className="billing-subtitle">
                Manage your plan, payments, and invoices
              </p>
            </div>
          </div>

          {/* ── Status Alerts ── */}
          {sub.status === 'trialing' && (
            <BillingAlert
              type="info"
              icon={InfoIcon}
              title="Free trial active"
              desc={`${sub.trialDaysRemaining ?? 0} days remaining — upgrade anytime to keep access.`}
            />
          )}
          {sub.status === 'overdue' && (
            <BillingAlert
              type="warning"
              icon={AlertIcon}
              title="Payment overdue"
              desc={`You have ${sub.graceDaysRemaining ?? 0} day${sub.graceDaysRemaining === 1 ? '' : 's'} before your center is suspended.`}
            />
          )}
          {sub.status === 'suspended' && (
            <BillingAlert
              type="danger"
              icon={XCircleIcon}
              title="Center suspended"
              desc="Contact support@reccenter.app to restore access."
            />
          )}
          {sub.status === 'active' && (
            <BillingAlert
              type="success"
              icon={CheckCircleIcon}
              title="Subscription active"
              desc="Your center is running. All features are accessible."
            />
          )}

          {/* ── Current Plan Card ── */}
          <div className="billing-plan-card">

            {/* Top row */}
            <div className="billing-plan-top">
              <div className="billing-plan-left">
                <div className="billing-plan-name-row">
                  <span className="billing-plan-name">
                    {planKey.charAt(0).toUpperCase() + planKey.slice(1)} Plan
                  </span>
                  <span className={`b-status-pill ${statusClass}`}>
                    {sub.status}
                  </span>
                </div>
                <span className="billing-plan-meta">
                  {sub.status === 'trialing' && sub.trialEndsAt
                    ? `Trial ends ${fmtDate(sub.trialEndsAt)}`
                    : sub.currentPeriodEnd
                    ? `Renews ${fmtDate(sub.currentPeriodEnd)}`
                    : 'No renewal date'
                  }
                </span>
              </div>

              <div className="billing-plan-price-block">
                <span className={`billing-plan-price-amount${price === 0 ? ' free' : ''}`}>
                  {price === 0 ? 'Free' : `NPR ${price.toLocaleString()}`}
                </span>
                {price > 0 && (
                  <span className="billing-plan-price-period">per month</span>
                )}
              </div>
            </div>

            {/* Features grid */}
            <div className="billing-plan-features">
              {features.map((feat) => (
                <div
                  key={feat.label}
                  className={`billing-feature-cell${feat.included ? '' : ' disabled'}`}
                >
                  {feat.included ? <CheckSmallIcon /> : <XCircleIcon />}
                  {feat.label}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="billing-plan-footer">
              {sub.currentPeriodEnd && (
                <div className="billing-next-date">
                  <span className="billing-next-label">
                    {sub.status === 'trialing' ? 'Trial ends' : 'Next billing'}
                  </span>
                  <span className="billing-next-value">
                    {fmtDate(sub.currentPeriodEnd)}
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginLeft: 'auto', alignItems: 'center' }}>
                {hasPending && (
                  <div className="billing-pending-notice">
                    <ClockIcon />
                    Upgrade pending review
                  </div>
                )}
                {canUpgrade && (
                  <button
                    className="b-btn b-btn-primary b-btn-lg"
                    onClick={() => setShowUpgrade(true)}
                  >
                    <ArrowUpIcon />
                    Upgrade Plan
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ── Upgrade Requests List ── */}
          {requests.length > 0 && (
            <UpgradeRequestsList
              requests={requests}
              onRefresh={loadData}
            />
          )}

          {/* ── Custom Domain ── */}
          {sub.limits?.customDomain && (
            <DomainSetup />
          )}

          {/* ── Invoice History ── */}
          {sub.invoices?.length > 0 && (
            <div className="b-panel">
              <div className="b-panel-header">
                <span className="b-panel-title">
                  <ReceiptIcon />
                  Invoice History
                </span>
                <span className="b-panel-count">
                  {sub.invoices.length} invoice{sub.invoices.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="billing-invoice-table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Amount</th>
                      <th>Period</th>
                      <th>Status</th>
                      <th>PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sub.invoices.map((inv) => (
                      <tr key={inv.invoiceNumber}>
                        <td>{inv.invoiceNumber}</td>
                        <td>
                          <span className="billing-invoice-amount">
                            NPR {inv.amount?.toLocaleString()}
                          </span>
                        </td>
                        <td>
                          <span className="billing-invoice-period">
                            {inv.billingPeriod?.start
                              ? `${fmtDate(inv.billingPeriod.start)} → ${fmtDate(inv.billingPeriod.end)}`
                              : '—'
                            }
                          </span>
                        </td>
                        <td>
                          <InvBadge status={inv.status} />
                        </td>
                        <td>
                          {inv.downloadUrl ? (
                            <a
                              href={inv.downloadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="billing-pdf-link"
                            >
                              <DownloadIcon />
                              PDF
                            </a>
                          ) : (
                            <span style={{ color: 'var(--b-text-4)', fontSize: 13 }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── Upgrade Modal ── */}
      {showUpgrade && (
        <UpgradePlanModal
          currentPlan={planKey}
          onClose={() => setShowUpgrade(false)}
          onSuccess={handleUpgradeSuccess}
        />
      )}
    </DashboardShell>
  )
}