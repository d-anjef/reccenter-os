import { useState, useEffect }   from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import DashboardShell            from '../../../components/layout/DashboardShell'
import ReportDateFilter          from '../components/ReportDateFilter'
import { MoneyTooltip }          from '../components/ReportTooltip'
import { ChartLineIcon, MoneyIcon, EmptyChartIcon } from '../components/ReportIcons'
import axiosInstance             from '../../../services/axiosInstance'
import '../reports.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const CHART_COLORS = ['#0a0a0a', '#2563eb', '#16a34a', '#d97706', '#dc2626', '#9333ea']

const fmtMoney = (v) => `Rs ${Number(v ?? 0).toLocaleString('en-IN')}`
const fmtK     = (v) => `Rs ${(v / 1000).toFixed(0)}k`

const getDefaultDates = () => {
  const to   = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 30)
  return {
    from: from.toISOString().split('T')[0],
    to  : to.toISOString().split('T')[0],
  }
}

// ─── Empty State ──────────────────────────────────────────────────────────────

const NoData = ({ label }) => (
  <div className="report-no-data">
    <div className="report-no-data-icon"><EmptyChartIcon /></div>
    <div className="report-no-data-title">No data</div>
    <div className="report-no-data-desc">{label}</div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const RevenueReport = () => {
  const defaults = getDefaultDates()

  const [from,    setFrom]    = useState(defaults.from)
  const [to,      setTo]      = useState(defaults.to)
  const [groupBy, setGroupBy] = useState('day')
  const [loading, setLoading] = useState(true)
  const [data,    setData]    = useState({
    revenueByPeriod       : [],
    revenueByMethod       : [],
    revenueByReferenceType: [],
    totalRevenue          : 0,
  })

  useEffect(() => {
    setLoading(true)
    axiosInstance.get('/reports/revenue', { params: { from, to, groupBy } })
      .then((res) => setData(res.data?.data ?? data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [from, to, groupBy])

  // Derived
  const periodData = data.revenueByPeriod.map((d) => ({
    period : d._id,
    revenue: d.totalRevenue,
    vat    : d.totalVat,
    count  : d.transactionCount,
  }))

  const methodData = data.revenueByMethod.map((d) => ({
    name : d._id?.replace('_', ' ')?.replace(/\b\w/g, (c) => c.toUpperCase()),
    value: d.totalRevenue,
    count: d.count,
  }))

  const refData = data.revenueByReferenceType.map((d) => ({
    name : d._id?.replace(/\b\w/g, (c) => c.toUpperCase()),
    value: d.totalRevenue,
    count: d.count,
  }))

  const totalTxns = data.revenueByPeriod.reduce((s, d) => s + (d.transactionCount ?? 0), 0)
  const totalVat  = data.revenueByPeriod.reduce((s, d) => s + (d.totalVat ?? 0), 0)
  const avgTxn    = totalTxns > 0 ? Math.round(data.totalRevenue / totalTxns) : 0

  return (
    <DashboardShell>
      <div className="rp-root">
        <div className="rp-page">

          {/* ── Header ── */}
          <div className="rp-header">
            <div className="rp-header-left">
              <span className="rp-eyebrow">Reports</span>
              <h1 className="rp-title">Revenue Report</h1>
            </div>
          </div>

          {/* ── Controls ── */}
          <ReportDateFilter
            from={from} to={to} groupBy={groupBy}
            onFromChange={setFrom} onToChange={setTo}
            onGroupByChange={setGroupBy}
          />

          {loading ? (
            <div className="rp-loading"><div className="rp-spinner" /></div>
          ) : (
            <>
              {/* ── KPI Row ── */}
              <div className="report-summary-grid">
                <div className="report-summary-item">
                  <div className="report-summary-label">Total Revenue</div>
                  <div className="report-summary-value" style={{ fontSize: 22 }}>
                    {fmtMoney(data.totalRevenue)}
                  </div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Total VAT</div>
                  <div className="report-summary-value" style={{ fontSize: 22 }}>
                    {fmtMoney(totalVat)}
                  </div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Transactions</div>
                  <div className="report-summary-value">{totalTxns}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Avg per Transaction</div>
                  <div className="report-summary-value" style={{ fontSize: 22 }}>
                    {fmtMoney(avgTxn)}
                  </div>
                </div>
              </div>

              {/* ── Revenue Over Time ── */}
              <div className="report-chart-card">
                <div className="report-chart-title">Revenue Over Time</div>
                {periodData.length > 0 ? (
                  <div className="report-chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={periodData}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor="#0a0a0a" stopOpacity={0.12} />
                            <stop offset="95%" stopColor="#0a0a0a" stopOpacity={0}    />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="period"
                          stroke="#d1d1d1"
                          fontSize={10}
                          tickLine={false}
                        />
                        <YAxis
                          stroke="#d1d1d1"
                          fontSize={10}
                          tickLine={false}
                          tickFormatter={fmtK}
                          width={56}
                        />
                        <Tooltip content={<MoneyTooltip />} />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          name="Revenue"
                          stroke="#0a0a0a"
                          strokeWidth={2}
                          fill="url(#revGrad)"
                          dot={false}
                          activeDot={{ r: 4, fill: '#0a0a0a', strokeWidth: 0 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <NoData label="No revenue data for this period" />
                )}
              </div>

              {/* ── Method + Category ── */}
              <div className="rp-col-2">

                {/* By Payment Method */}
                <div className="report-chart-card">
                  <div className="report-chart-title">By Payment Method</div>
                  {methodData.length > 0 ? (
                    <>
                      <div className="report-chart-wrapper" style={{ height: 220 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={methodData}
                              cx="50%"
                              cy="50%"
                              innerRadius={55}
                              outerRadius={85}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {methodData.map((_, i) => (
                                <Cell
                                  key={i}
                                  fill={CHART_COLORS[i % CHART_COLORS.length]}
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(v) => fmtMoney(v)}
                              contentStyle={{
                                background  : '#fff',
                                border      : '1px solid #e8e8e8',
                                borderRadius: 10,
                                fontSize    : 12,
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="report-breakdown-list">
                        {methodData.map((item, i) => (
                          <div key={item.name} className="report-breakdown-item">
                            <div className="report-breakdown-left">
                              <div
                                className="report-breakdown-dot"
                                style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                              />
                              <span className="report-breakdown-label">{item.name}</span>
                              <span className="report-breakdown-count">
                                ({item.count} txns)
                              </span>
                            </div>
                            <div className="report-breakdown-right">
                              <span className="report-breakdown-value">
                                {fmtMoney(item.value)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <NoData label="No method data" />
                  )}
                </div>

                {/* By Category */}
                <div className="report-chart-card">
                  <div className="report-chart-title">By Category</div>
                  {refData.length > 0 ? (
                    <>
                      <div className="report-chart-wrapper" style={{ height: 220 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={refData} layout="vertical">
                            <CartesianGrid
                              strokeDasharray="3 3"
                              stroke="#f0f0f0"
                              horizontal={false}
                            />
                            <XAxis
                              type="number"
                              stroke="#d1d1d1"
                              fontSize={10}
                              tickLine={false}
                              tickFormatter={fmtK}
                            />
                            <YAxis
                              type="category"
                              dataKey="name"
                              stroke="#d1d1d1"
                              fontSize={11}
                              width={72}
                              tickLine={false}
                            />
                            <Tooltip
                              formatter={(v) => fmtMoney(v)}
                              contentStyle={{
                                background  : '#fff',
                                border      : '1px solid #e8e8e8',
                                borderRadius: 10,
                                fontSize    : 12,
                              }}
                            />
                            <Bar
                              dataKey="value"
                              name="Revenue"
                              fill="#0a0a0a"
                              radius={[0, 4, 4, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="report-breakdown-list">
                        {refData.map((item) => (
                          <div key={item.name} className="report-breakdown-item">
                            <span className="report-breakdown-label">{item.name}</span>
                            <div className="report-breakdown-right">
                              <span className="report-breakdown-value">
                                {fmtMoney(item.value)}
                              </span>
                              <span className="report-breakdown-count">
                                {item.count} txns
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <NoData label="No category data" />
                  )}
                </div>

              </div>
            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default RevenueReport