// client/src/features/superadmin/pages/RevenueDashboard.jsx

import { useEffect, useState, useCallback } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import { superadminApi } from '../services/superadmin.api'
import RevenueChart from '../components/RevenueChart'
import '../superadmin.styles.css'

const PERIODS = [
  { value: '7d',  label: '7 days'   },
  { value: '30d', label: '30 days'  },
  { value: '90d', label: '90 days'  },
  { value: '1y',  label: '1 year'   },
]

const METHOD_LABELS = {
  khalti:       { label: 'Khalti',        icon: '💜' },
  esewa:        { label: 'eSewa',          icon: '💚' },
  bank_transfer:{ label: 'Bank Transfer',  icon: '🏦' },
  cash:         { label: 'Cash',           icon: '💵' },
}

export default function RevenueDashboard() {
  const [data, setData]     = useState(null)
  const [period, setPeriod] = useState('30d')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await superadminApi.getRevenueAnalytics(period)
      setData(result)
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => { load() }, [load])

  const totalRevenue = data?.revenueOverTime
    ?.reduce((sum, d) => sum + d.revenue, 0) || 0

  return (
    <DashboardShell>
      <div className="sa-page">
        {/* Header */}
        <div className="sa-page-header">
          <div>
            <h1>Revenue Dashboard</h1>
            <span className="sa-muted">
              Platform-wide transaction analytics
            </span>
          </div>

          {/* Period selector */}
          <div className="sa-period-tabs">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                className={`sa-period-tab ${period === p.value ? 'active' : ''}`}
                onClick={() => setPeriod(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="sa-loading">Loading revenue data...</div>
        ) : (
          <>
            {/* Top stat cards */}
            <div className="sa-stats-grid">
              <div className="sa-stat-card">
                <div className="sa-stat-icon">💰</div>
                <div className="sa-stat-value">
                  NPR {totalRevenue.toLocaleString()}
                </div>
                <div className="sa-stat-label">
                  Revenue ({PERIODS.find((p) => p.value === period)?.label})
                </div>
                <div className="sa-stat-sub">
                  {data.totalTransactions} transactions
                </div>
              </div>

              <div className="sa-stat-card">
                <div className="sa-stat-icon">📊</div>
                <div className="sa-stat-value">
                  NPR {data.avgOrderValue?.toLocaleString()}
                </div>
                <div className="sa-stat-label">Average Order Value</div>
                <div className="sa-stat-sub">per transaction</div>
              </div>

              <div className="sa-stat-card">
                <div className="sa-stat-icon">🏢</div>
                <div className="sa-stat-value">
                  {data.newCentersOverTime?.reduce((s, d) => s + d.count, 0)}
                </div>
                <div className="sa-stat-label">New Centers</div>
                <div className="sa-stat-sub">
                  in last {PERIODS.find((p) => p.value === period)?.label}
                </div>
              </div>

              <div className="sa-stat-card">
                <div className="sa-stat-icon">📈</div>
                <div className="sa-stat-value">
                  NPR {data.totalGmv?.toLocaleString()}
                </div>
                <div className="sa-stat-label">Total GMV</div>
                <div className="sa-stat-sub">all time</div>
              </div>
            </div>

            {/* Revenue over time chart */}
            <div className="sa-card" style={{ padding: 28 }}>
              <div className="sa-card-header">
                <h3>Revenue Over Time</h3>
                <span className="sa-muted">
                  Daily booking payments processed
                </span>
              </div>
              <RevenueChart
                data={data.revenueOverTime}
                dataKey="revenue"
                color="#0a0a0a"
              />
            </div>

            {/* Two column */}
            <div className="sa-grid-2">
              {/* Top centers */}
              <div className="sa-card">
                <div className="sa-card-header">
                  <h3>Top Centers by Revenue</h3>
                </div>
                <div className="sa-rank-list">
                  {data.revenueByCenterTop?.map((c, idx) => (
                    <div key={c._id} className="sa-rank-item">
                      <span className="sa-rank-num">#{idx + 1}</span>
                      <div className="sa-rank-info">
                        <div className="sa-rank-name">
                          {c.centerName || 'Unknown Center'}
                        </div>
                        <div className="sa-rank-meta">
                          {c.count} transactions
                        </div>
                      </div>
                      <div className="sa-rank-value">
                        NPR {c.revenue.toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {!data.revenueByCenterTop?.length && (
                    <div className="sa-empty">
                      <div className="sa-empty-icon">📊</div>
                      <div className="sa-empty-text">No revenue data yet</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Revenue by method */}
              <div className="sa-card">
                <div className="sa-card-header">
                  <h3>Payment Methods</h3>
                </div>
                <div className="sa-method-list">
                  {data.revenueByMethod?.map((m) => {
                    const meta = METHOD_LABELS[m._id] || {
                      label: m._id,
                      icon: '💳',
                    }
                    const total = data.revenueByMethod.reduce(
                      (s, x) => s + x.total,
                      0
                    )
                    const pct = total > 0
                      ? ((m.total / total) * 100).toFixed(1)
                      : 0

                    return (
                      <div key={m._id} className="sa-method-item">
                        <div className="sa-method-head">
                          <span className="sa-method-icon">{meta.icon}</span>
                          <span className="sa-method-label">{meta.label}</span>
                          <span className="sa-method-pct">{pct}%</span>
                        </div>
                        <div className="sa-method-bar-wrap">
                          <div
                            className="sa-method-bar"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="sa-method-amount">
                          NPR {m.total.toLocaleString()}
                          <span className="sa-method-count">
                            · {m.count} txns
                          </span>
                        </div>
                      </div>
                    )
                  })}
                  {!data.revenueByMethod?.length && (
                    <div className="sa-empty">
                      <div className="sa-empty-icon">💳</div>
                      <div className="sa-empty-text">No payment data yet</div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* New centers over time */}
            <div className="sa-card" style={{ padding: 28 }}>
              <div className="sa-card-header">
                <h3>New Center Signups</h3>
                <span className="sa-muted">Centers registered per day</span>
              </div>
              <RevenueChart
                data={data.newCentersOverTime}
                dataKey="count"
                color="#16a34a"
                label="Centers"
              />
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  )
}