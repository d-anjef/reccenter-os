import { useState, useEffect }  from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import DashboardShell           from '../../../components/layout/DashboardShell'
import ReportDateFilter         from '../components/ReportDateFilter'
import axiosInstance             from '../../../services/axiosInstance'
import '../reports.styles.css'

const COLORS = ['#0f766e', '#14b8a6', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: '8px',
      padding: '10px 14px',
      fontSize: '13px',
    }}>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '4px' }}>{label}</p>
      {payload.map((entry, index) => (
        <p key={index} style={{ color: entry.color, fontWeight: 600 }}>
          {entry.name}: Rs. {entry.value?.toLocaleString()}
        </p>
      ))}
    </div>
  )
}

const getDefaultDates = () => {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 30)
  return {
    from: from.toISOString().split('T')[0],
    to  : to.toISOString().split('T')[0],
  }
}

const RevenueReport = () => {
  const defaults = getDefaultDates()

  const [from, setFrom]       = useState(defaults.from)
  const [to, setTo]           = useState(defaults.to)
  const [groupBy, setGroupBy] = useState('day')
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData]       = useState({
    revenueByPeriod       : [],
    revenueByMethod       : [],
    revenueByReferenceType: [],
    totalRevenue          : 0,
  })

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true)
      try {
        const response = await axiosInstance.get('/reports/revenue', {
          params: { from, to, groupBy },
        })
        setData(response.data?.data ?? {
          revenueByPeriod: [], revenueByMethod: [],
          revenueByReferenceType: [], totalRevenue: 0,
        })
      } catch {
        setData({
          revenueByPeriod: [], revenueByMethod: [],
          revenueByReferenceType: [], totalRevenue: 0,
        })
      } finally {
        setIsLoading(false)
      }
    }
    fetchReport()
  }, [from, to, groupBy])

  const periodChartData = data.revenueByPeriod.map((item) => ({
    period  : item._id,
    revenue : item.totalRevenue,
    vat     : item.totalVat,
    count   : item.transactionCount,
  }))

  const methodChartData = data.revenueByMethod.map((item) => ({
    name : item._id?.charAt(0).toUpperCase() + item._id?.slice(1),
    value: item.totalRevenue,
    count: item.count,
  }))

  const refTypeData = data.revenueByReferenceType.map((item) => ({
    name : item._id?.charAt(0).toUpperCase() + item._id?.slice(1),
    value: item.totalRevenue,
    count: item.count,
  }))

  const totalTransactions = data.revenueByPeriod.reduce(
    (sum, item) => sum + (item.transactionCount ?? 0), 0
  )

  const totalVat = data.revenueByPeriod.reduce(
    (sum, item) => sum + (item.totalVat ?? 0), 0
  )

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Revenue Report</h1>
      </div>

      <ReportDateFilter
        from={from}
        to={to}
        groupBy={groupBy}
        onFromChange={setFrom}
        onToChange={setTo}
        onGroupByChange={setGroupBy}
      />

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="report-summary-grid">
            <div className="report-summary-item">
              <div className="report-summary-label">Total Revenue</div>
              <div className="report-summary-value" style={{ color: 'var(--color-primary-light)' }}>
                Rs. {data.totalRevenue?.toLocaleString()}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Total VAT</div>
              <div className="report-summary-value">
                Rs. {totalVat.toLocaleString()}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Transactions</div>
              <div className="report-summary-value">{totalTransactions}</div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Avg per Txn</div>
              <div className="report-summary-value">
                Rs. {totalTransactions > 0
                  ? Math.round(data.totalRevenue / totalTransactions).toLocaleString()
                  : 0}
              </div>
            </div>
          </div>

          {/* Revenue Over Time Chart */}
          <div className="report-chart-card">
            <div className="report-chart-title">Revenue Over Time</div>
            {periodChartData.length > 0 ? (
              <div className="report-chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={periodChartData}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f766e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#273449" />
                    <XAxis
                      dataKey="period"
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                      tickFormatter={(v) => 'Rs.' + (v / 1000).toFixed(0) + 'k'}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#0f766e"
                      strokeWidth={2}
                      fill="url(#revenueGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="report-no-data">
                <div className="report-no-data-icon">📊</div>
                <p>No revenue data for this period</p>
              </div>
            )}
          </div>

          {/* Revenue by Method + Reference Type */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* By Payment Method */}
            <div className="report-chart-card">
              <div className="report-chart-title">By Payment Method</div>
              {methodChartData.length > 0 ? (
                <>
                  <div className="report-chart-wrapper" style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={methodChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {methodChartData.map((_, index) => (
                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => 'Rs. ' + value.toLocaleString()}
                          contentStyle={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '8px',
                            fontSize: '13px',
                          }}
                        />
                        <Legend
                          wrapperStyle={{ fontSize: '12px', color: 'var(--color-text-muted)' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="report-breakdown-list">
                    {methodChartData.map((item, index) => (
                      <div key={item.name} className="report-breakdown-item">
                        <div className="flex items-center" style={{ gap: '8px' }}>
                          <div style={{
                            width: 10, height: 10, borderRadius: '50%',
                            background: COLORS[index % COLORS.length],
                          }} />
                          <span className="report-breakdown-label">{item.name}</span>
                        </div>
                        <div>
                          <span className="report-breakdown-value">
                            Rs. {item.value?.toLocaleString()}
                          </span>
                          <span className="report-breakdown-count">
                            ({item.count} txns)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="report-no-data">
                  <p className="text-muted text-sm">No method data</p>
                </div>
              )}
            </div>

            {/* By Reference Type */}
            <div className="report-chart-card">
              <div className="report-chart-title">By Category</div>
              {refTypeData.length > 0 ? (
                <>
                  <div className="report-chart-wrapper" style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={refTypeData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#273449" horizontal={false} />
                        <XAxis
                          type="number"
                          stroke="#475569"
                          fontSize={11}
                          tickFormatter={(v) => 'Rs.' + (v / 1000).toFixed(0) + 'k'}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          stroke="#475569"
                          fontSize={11}
                          width={80}
                        />
                        <Tooltip
                          formatter={(value) => 'Rs. ' + value.toLocaleString()}
                          contentStyle={{
                            background: 'var(--color-surface)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '8px',
                            fontSize: '13px',
                          }}
                        />
                        <Bar dataKey="value" name="Revenue" fill="#14b8a6" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="report-breakdown-list">
                    {refTypeData.map((item) => (
                      <div key={item.name} className="report-breakdown-item">
                        <span className="report-breakdown-label">{item.name}</span>
                        <div>
                          <span className="report-breakdown-value">
                            Rs. {item.value?.toLocaleString()}
                          </span>
                          <span className="report-breakdown-count">({item.count})</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="report-no-data">
                  <p className="text-muted text-sm">No category data</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

export default RevenueReport