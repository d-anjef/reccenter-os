// client/src/features/superadmin/pages/SubscriptionAnalytics.jsx

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { superadminApi } from '../services/superadmin.api'
import '../superadmin.styles.css'

const PLAN_COLORS = {
  trial:      { bg: '#f1f5f9', fg: '#475569', bar: '#94a3b8' },
  starter:    { bg: '#dbeafe', fg: '#1d4ed8', bar: '#3b82f6' },
  pro:        { bg: '#dcfce7', fg: '#15803d', bar: '#22c55e' },
  enterprise: { bg: '#fef3c7', fg: '#92400e', bar: '#f59e0b' },
}

const STATUS_COLORS = {
  trialing:  { bg: '#fef3c7', fg: '#92400e' },
  active:    { bg: '#dcfce7', fg: '#15803d' },
  overdue:   { bg: '#ffedd5', fg: '#9a3412' },
  suspended: { bg: '#fee2e2', fg: '#b91c1c' },
  cancelled: { bg: '#f1f5f9', fg: '#64748b' },
}

export default function SubscriptionAnalytics() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    superadminApi.getSubscriptionAnalytics()
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <DashboardShell>
        <div className="sa-page">
          <div className="sa-loading">Loading subscription data...</div>
        </div>
      </DashboardShell>
    )
  }

  const maxPlanCount = Math.max(...(data.byPlan?.map((p) => p.count) || [1]))
  const maxStatusCount = Math.max(...(data.byStatus?.map((s) => s.count) || [1]))

  return (
    <DashboardShell>
      <div className="sa-page">
        <div className="sa-page-header">
          <div>
            <h1>Subscription Analytics</h1>
            <span className="sa-muted">
              Plan distribution, conversions, and growth
            </span>
          </div>
        </div>

        {/* KPI cards */}
        <div className="sa-stats-grid">
          <div className="sa-stat-card">
            <div className="sa-stat-icon">🏢</div>
            <div className="sa-stat-value">{data.summary.total}</div>
            <div className="sa-stat-label">Total Subscriptions</div>
          </div>

          <div className="sa-stat-card">
            <div className="sa-stat-icon">✅</div>
            <div className="sa-stat-value">{data.summary.active}</div>
            <div className="sa-stat-label">Active Paid</div>
            <div className="sa-stat-sub">Currently paying</div>
          </div>

          <div className="sa-stat-card">
            <div className="sa-stat-icon">🎯</div>
            <div className="sa-stat-value">{data.summary.conversionRate}%</div>
            <div className="sa-stat-label">Trial Conversion</div>
            <div className="sa-stat-sub">
              {data.summary.converted} of {data.summary.total} converted
            </div>
          </div>

          <div className="sa-stat-card">
            <div className="sa-stat-icon">📉</div>
            <div className="sa-stat-value">{data.churnThisMonth}</div>
            <div className="sa-stat-label">Churn This Month</div>
            <div className="sa-stat-sub">Cancelled subscriptions</div>
          </div>
        </div>

        <div className="sa-grid-2">
          {/* Plan distribution */}
          <div className="sa-card">
            <div className="sa-card-header">
              <h3>Plan Distribution</h3>
            </div>
            <div className="sa-dist-list">
              {data.byPlan?.map((p) => {
                const colors = PLAN_COLORS[p._id] || PLAN_COLORS.trial
                const pct = maxPlanCount > 0
                  ? ((p.count / maxPlanCount) * 100).toFixed(0)
                  : 0
                return (
                  <div key={p._id} className="sa-dist-item">
                    <div className="sa-dist-head">
                      <span
                        className="sa-pill"
                        style={{ background: colors.bg, color: colors.fg }}
                      >
                        {p._id}
                      </span>
                      <div className="sa-dist-numbers">
                        <span className="sa-dist-count">{p.count} centers</span>
                        {p.mrr > 0 && (
                          <span className="sa-dist-mrr">
                            NPR {p.mrr.toLocaleString()} MRR
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="sa-dist-bar-wrap">
                      <div
                        className="sa-dist-bar"
                        style={{
                          width: `${pct}%`,
                          background: colors.bar,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Status distribution */}
          <div className="sa-card">
            <div className="sa-card-header">
              <h3>Subscription Status</h3>
            </div>
            <div className="sa-dist-list">
              {data.byStatus?.map((s) => {
                const colors = STATUS_COLORS[s._id] || {}
                const pct = maxStatusCount > 0
                  ? ((s.count / maxStatusCount) * 100).toFixed(0)
                  : 0
                return (
                  <div key={s._id} className="sa-dist-item">
                    <div className="sa-dist-head">
                      <span
                        className="sa-pill"
                        style={{ background: colors.bg, color: colors.fg }}
                      >
                        {s._id}
                      </span>
                      <span className="sa-dist-count">{s.count}</span>
                    </div>
                    <div className="sa-dist-bar-wrap">
                      <div
                        className="sa-dist-bar"
                        style={{
                          width: `${pct}%`,
                          background: colors.fg,
                          opacity: 0.7,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Conversion funnel */}
        <div className="sa-card">
          <div className="sa-card-header">
            <h3>Conversion Funnel</h3>
            <span className="sa-muted">
              How centers move through subscription stages
            </span>
          </div>
          <div className="sa-funnel">
            <div className="sa-funnel-stage">
              <div className="sa-funnel-bar-wrap">
                <div
                  className="sa-funnel-bar"
                  style={{
                    height: '100%',
                    background: '#94a3b8',
                  }}
                />
              </div>
              <div className="sa-funnel-value">{data.summary.total}</div>
              <div className="sa-funnel-label">Total Signups</div>
            </div>

            <div className="sa-funnel-arrow">→</div>

            <div className="sa-funnel-stage">
              <div className="sa-funnel-bar-wrap">
                <div
                  className="sa-funnel-bar"
                  style={{
                    height: data.summary.total > 0
                      ? `${(data.summary.trialing / data.summary.total) * 100}%`
                      : '0%',
                    background: '#f59e0b',
                  }}
                />
              </div>
              <div className="sa-funnel-value">{data.summary.trialing}</div>
              <div className="sa-funnel-label">In Trial</div>
            </div>

            <div className="sa-funnel-arrow">→</div>

            <div className="sa-funnel-stage">
              <div className="sa-funnel-bar-wrap">
                <div
                  className="sa-funnel-bar"
                  style={{
                    height: data.summary.total > 0
                      ? `${(data.summary.converted / data.summary.total) * 100}%`
                      : '0%',
                    background: '#3b82f6',
                  }}
                />
              </div>
              <div className="sa-funnel-value">{data.summary.converted}</div>
              <div className="sa-funnel-label">Converted to Paid</div>
            </div>

            <div className="sa-funnel-arrow">→</div>

            <div className="sa-funnel-stage">
              <div className="sa-funnel-bar-wrap">
                <div
                  className="sa-funnel-bar"
                  style={{
                    height: data.summary.total > 0
                      ? `${(data.summary.active / data.summary.total) * 100}%`
                      : '0%',
                    background: '#22c55e',
                  }}
                />
              </div>
              <div className="sa-funnel-value">{data.summary.active}</div>
              <div className="sa-funnel-label">Active Today</div>
            </div>
          </div>
        </div>

        {/* Recent upgrades */}
        {data.recentUpgrades?.length > 0 && (
          <div className="sa-card">
            <div className="sa-card-header">
              <h3>Recent Upgrades</h3>
              <Link to="/admin/upgrade-requests" className="sa-link">
                View all requests →
              </Link>
            </div>
            <div className="sa-rank-list">
              {data.recentUpgrades.map((sub) => (
                <div key={sub._id} className="sa-rank-item">
                  <span
                    className="sa-pill"
                    style={{
                      background: PLAN_COLORS[sub.plan]?.bg,
                      color: PLAN_COLORS[sub.plan]?.fg,
                    }}
                  >
                    {sub.plan}
                  </span>
                  <div className="sa-rank-info">
                    <div className="sa-rank-name">
                      {sub.centerId?.name || 'Unknown'}
                    </div>
                    <div className="sa-rank-meta">
                      /{sub.centerId?.slug}
                    </div>
                  </div>
                  <div className="sa-rank-value sa-muted">
                    {new Date(sub.updatedAt).toLocaleDateString('en-NP', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}