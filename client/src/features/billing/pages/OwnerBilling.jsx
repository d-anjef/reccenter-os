// client/src/features/billing/pages/OwnerBilling.jsx

import { useEffect, useState, useCallback } from 'react'
import DashboardShell           from '../../../components/layout/DashboardShell'
import { subscriptionApi }      from '../services/subscription.api'
import { upgradeRequestApi }    from '../services/upgradeRequest.api'
import DomainSetup              from '../components/DomainSetup'
import UpgradePlanModal         from '../components/UpgradePlanModal'
import UpgradeRequestsList      from '../components/UpgradeRequestsList'
import '../billing.styles.css'

const STATUS_COLORS = {
  trialing:  '#f59e0b',
  active:    '#22c55e',
  overdue:   '#f97316',
  suspended: '#ef4444',
  cancelled: '#94a3b8',
}

const PLAN_PRICES = {
  trial: 0, starter: 3000, pro: 7000, enterprise: 15000,
}

const PLAN_FEATURES = {
  trial:      ['2 Facilities', '3 Staff', 'No Analytics', 'No Custom Domain'],
  starter:    ['3 Facilities', '5 Staff', 'No Analytics', 'No Custom Domain'],
  pro:        ['10 Facilities', '15 Staff', '✅ Analytics', '✅ Custom Domain'],
  enterprise: ['Unlimited Facilities', 'Unlimited Staff', '✅ Analytics', '✅ Custom Domain'],
}

export default function OwnerBilling() {
  const [sub, setSub]                   = useState(null)
  const [requests, setRequests]         = useState([])
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const loadData = useCallback(async () => {
    try {
      const [subData, reqData] = await Promise.all([
        subscriptionApi.getMine(),
        upgradeRequestApi.getMine().catch(() => []),
      ])
      setSub(subData)
      setRequests(reqData || [])
      setError(null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load billing info.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const hasPendingRequest = requests.some((r) => r.status === 'pending')
  const canUpgrade = sub && sub.plan !== 'enterprise' && !hasPendingRequest

  if (loading) {
    return (
      <DashboardShell>
        <div className="billing-loading">Loading billing info...</div>
      </DashboardShell>
    )
  }

  if (error) {
    return (
      <DashboardShell>
        <div className="billing-page">
          <h1>Billing &amp; Subscription</h1>
          <div className="billing-alert danger">⚠ {error}</div>
        </div>
      </DashboardShell>
    )
  }

  if (!sub) {
    return (
      <DashboardShell>
        <div className="billing-page">
          <h1>Billing &amp; Subscription</h1>
          <div className="billing-alert warning">
            No subscription found. Contact{' '}
            <a href="mailto:support@reccenter.app">support@reccenter.app</a>.
          </div>
        </div>
      </DashboardShell>
    )
  }

  const planKey = sub.plan || 'trial'
  const price   = PLAN_PRICES[planKey] ?? 0
  const features = PLAN_FEATURES[planKey] || []

  return (
    <DashboardShell>
      <div className="billing-page">
        <h1>Billing &amp; Subscription</h1>

        {/* Status Banners */}
        {sub.status === 'overdue' && (
          <div className="billing-alert warning">
            ⚠ Payment overdue. <strong>{sub.graceDaysRemaining} days</strong> until suspension.
          </div>
        )}
        {sub.status === 'suspended' && (
          <div className="billing-alert danger">
            ⛔ Your center has been suspended. Contact support@reccenter.app.
          </div>
        )}
        {sub.status === 'trialing' && (
          <div className="billing-alert info">
            🎉 Free trial active — <strong>{sub.trialDaysRemaining ?? 0} days</strong> remaining.
          </div>
        )}

        {/* Current Plan Card */}
        <div className="billing-card">
          <div className="billing-plan-header">
            <div>
              <h2 style={{ textTransform: 'capitalize' }}>{planKey} Plan</h2>
              {sub.status && (
                <span
                  className="billing-status-badge"
                  style={{
                    background: (STATUS_COLORS[sub.status] || '#999') + '22',
                    color:      STATUS_COLORS[sub.status] || '#999',
                  }}
                >
                  {sub.status}
                </span>
              )}
            </div>
            <div className="billing-plan-price">
              {price === 0 ? 'Free' : `NPR ${price.toLocaleString()} / month`}
            </div>
          </div>

          <ul className="billing-features">
            {features.map((f) => <li key={f}>{f}</li>)}
          </ul>

          {sub.currentPeriodEnd && (
            <p className="billing-period">
              Next billing: {new Date(sub.currentPeriodEnd).toLocaleDateString('en-NP')}
            </p>
          )}
          {sub.trialEndsAt && sub.status === 'trialing' && (
            <p className="billing-period">
              Trial ends: {new Date(sub.trialEndsAt).toLocaleDateString('en-NP')}
            </p>
          )}

          {/* Upgrade Button */}
          {canUpgrade && (
            <button
              className="billing-upgrade-btn"
              onClick={() => setShowUpgradeModal(true)}
            >
              ⬆ Upgrade Plan
            </button>
          )}

          {hasPendingRequest && (
            <div className="billing-pending-notice">
              ⏳ You have a pending upgrade request — see below.
            </div>
          )}
        </div>

        {/* Upgrade Requests */}
        <UpgradeRequestsList requests={requests} onRefresh={loadData} />

        {/* Custom Domain */}
        {sub.limits?.customDomain && <DomainSetup />}

        {/* Invoice History */}
        {sub.invoices?.length > 0 && (
          <div className="billing-card">
            <h3>Invoice History</h3>
            <table className="billing-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Amount</th>
                  <th>Period</th>
                  <th>Status</th>
                  <th>Download</th>
                </tr>
              </thead>
              <tbody>
                {sub.invoices.map((inv) => (
                  <tr key={inv.invoiceNumber}>
                    <td>{inv.invoiceNumber}</td>
                    <td>NPR {inv.amount?.toLocaleString()}</td>
                    <td>
                      {inv.billingPeriod?.start
                        ? `${new Date(inv.billingPeriod.start).toLocaleDateString('en-NP')} → ${new Date(inv.billingPeriod.end).toLocaleDateString('en-NP')}`
                        : '—'}
                    </td>
                    <td>
                      <span className={`billing-badge ${inv.status}`}>{inv.status}</span>
                    </td>
                    <td>
                      {inv.downloadUrl ? (
                        <a href={inv.downloadUrl} target="_blank" rel="noreferrer" className="billing-download">
                          📄 PDF
                        </a>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showUpgradeModal && (
          <UpgradePlanModal
            currentPlan={planKey}
            onClose={() => setShowUpgradeModal(false)}
            onSuccess={() => { setShowUpgradeModal(false); loadData() }}
          />
        )}
      </div>
    </DashboardShell>
  )
}