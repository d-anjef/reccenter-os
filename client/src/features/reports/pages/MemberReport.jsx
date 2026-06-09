import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import DashboardShell    from '../../../components/layout/DashboardShell'
import ReportDateFilter  from '../components/ReportDateFilter'
import { CountTooltip }  from '../components/ReportTooltip'
import { UsersIcon, EmptyChartIcon } from '../components/ReportIcons'
import axiosInstance     from '../../../services/axiosInstance'
import '../reports.styles.css'

const getDefaultDates = () => {
  const to   = new Date()
  const from = new Date()
  from.setMonth(from.getMonth() - 6)
  return {
    from: from.toISOString().split('T')[0],
    to  : to.toISOString().split('T')[0],
  }
}

const NoData = ({ label }) => (
  <div className="report-no-data">
    <div className="report-no-data-icon"><EmptyChartIcon /></div>
    <div className="report-no-data-title">No data</div>
    <div className="report-no-data-desc">{label}</div>
  </div>
)

const MemberReport = () => {
  const defaults = getDefaultDates()

  const [from,    setFrom]    = useState(defaults.from)
  const [to,      setTo]      = useState(defaults.to)
  const [loading, setLoading] = useState(true)
  const [data,    setData]    = useState({
    newMembersCount   : 0,
    activeMemberships : 0,
    expiredMemberships: 0,
    membersByMonth    : [],
  })

  useEffect(() => {
    setLoading(true)
    axiosInstance.get('/reports/members', { params: { from, to } })
      .then((res) => setData(res.data?.data ?? data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [from, to])

  const monthlyData = data.membersByMonth.map((d) => ({
    month: d._id,
    count: d.count,
  }))

  const total    = data.activeMemberships + data.expiredMemberships
  const churnPct = total > 0
    ? ((data.expiredMemberships / total) * 100).toFixed(1)
    : '0.0'

  const BREAKDOWN = [
    {
      label: 'Active Memberships',
      value: data.activeMemberships,
      pct  : total > 0 ? Math.round((data.activeMemberships / total) * 100) : 0,
      color: '#16a34a',
    },
    {
      label: 'Expired',
      value: data.expiredMemberships,
      pct  : total > 0 ? Math.round((data.expiredMemberships / total) * 100) : 0,
      color: '#dc2626',
    },
    {
      label: 'New Signups (Period)',
      value: data.newMembersCount,
      pct  : null,
      color: '#2563eb',
    },
  ]

  return (
    <DashboardShell>
      <div className="rp-root">
        <div className="rp-page">

          <div className="rp-header">
            <div className="rp-header-left">
              <span className="rp-eyebrow">Reports</span>
              <h1 className="rp-title">Member Report</h1>
            </div>
          </div>

          <ReportDateFilter
            from={from} to={to}
            onFromChange={setFrom} onToChange={setTo}
          />

          {loading ? (
            <div className="rp-loading"><div className="rp-spinner" /></div>
          ) : (
            <>
              {/* KPIs */}
              <div className="report-summary-grid">
                <div className="report-summary-item">
                  <div className="report-summary-label">New Members</div>
                  <div className="report-summary-value">{data.newMembersCount}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Active Memberships</div>
                  <div className="report-summary-value">{data.activeMemberships}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Expired</div>
                  <div className="report-summary-value">{data.expiredMemberships}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Churn Rate</div>
                  <div className="report-summary-value">{churnPct}%</div>
                </div>
              </div>

              {/* Monthly Signups */}
              <div className="report-chart-card">
                <div className="report-chart-title">Member Signups Over Time</div>
                {monthlyData.length > 0 ? (
                  <div className="report-chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="month"
                          stroke="#d1d1d1"
                          fontSize={11}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#d1d1d1"
                          fontSize={10}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip content={<CountTooltip />} />
                        <Bar
                          dataKey="count"
                          name="New Members"
                          fill="#0a0a0a"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <NoData label="No signup data for this period" />
                )}
              </div>

              {/* Membership Breakdown */}
              <div className="report-chart-card">
                <div className="report-chart-title">Membership Status</div>
                <div className="report-breakdown-list">
                  {BREAKDOWN.map((item) => (
                    <div key={item.label} className="report-bar-row">
                      <div className="report-bar-header">
                        <div className="report-breakdown-left">
                          <div
                            className="report-breakdown-dot"
                            style={{ background: item.color }}
                          />
                          <span className="report-breakdown-label">{item.label}</span>
                        </div>
                        <span className="report-breakdown-value">{item.value}</span>
                      </div>
                      {item.pct !== null && (
                        <div className="report-bar-track">
                          <div
                            className="report-bar-fill"
                            style={{
                              width     : `${item.pct}%`,
                              background: item.color,
                            }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MemberReport