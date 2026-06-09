import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import DashboardShell    from '../../../components/layout/DashboardShell'
import ReportDateFilter  from '../components/ReportDateFilter'
import { CountTooltip }  from '../components/ReportTooltip'
import { GridIcon, EmptyChartIcon } from '../components/ReportIcons'
import axiosInstance     from '../../../services/axiosInstance'
import '../reports.styles.css'

const getDefaultDates = () => {
  const to   = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 30)
  return {
    from: from.toISOString().split('T')[0],
    to  : to.toISOString().split('T')[0],
  }
}

const fmtMoney = (v) => `Rs ${Number(v ?? 0).toLocaleString('en-IN')}`

const NoData = ({ label }) => (
  <div className="report-no-data">
    <div className="report-no-data-icon"><EmptyChartIcon /></div>
    <div className="report-no-data-title">No data</div>
    <div className="report-no-data-desc">{label}</div>
  </div>
)

const UtilizationReport = () => {
  const defaults = getDefaultDates()

  const [from,    setFrom]    = useState(defaults.from)
  const [to,      setTo]      = useState(defaults.to)
  const [loading, setLoading] = useState(true)
  const [data,    setData]    = useState({
    bookingsByFacility: [],
    hourlyHeatmap     : [],
  })

  useEffect(() => {
    setLoading(true)
    axiosInstance.get('/reports/utilization', { params: { from, to } })
      .then((res) => setData(res.data?.data ?? data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [from, to])

  // Derived
  const facilityData = data.bookingsByFacility.map((d) => ({
    name    : d.facilityName,
    bookings: d.totalBookings,
    revenue : d.totalRevenue,
  }))

  // 24-hour heatmap
  const heatmapData = Array.from({ length: 24 }, (_, h) => {
    const key   = h.toString().padStart(2, '0')
    const match = data.hourlyHeatmap.find((x) => x._id === key)
    return { hour: `${key}:00`, count: match?.count ?? 0 }
  })

  const maxCount = Math.max(...heatmapData.map((h) => h.count), 1)

  const getLevel = (count) => {
    if (count === 0) return 0
    const r = count / maxCount
    if (r < 0.2) return 1
    if (r < 0.4) return 2
    if (r < 0.6) return 3
    if (r < 0.8) return 4
    return 5
  }

  const totalBookings = data.bookingsByFacility.reduce((s, f) => s + (f.totalBookings ?? 0), 0)
  const totalRevenue  = data.bookingsByFacility.reduce((s, f) => s + (f.totalRevenue  ?? 0), 0)
  const peakHour      = heatmapData.reduce((max, h) => h.count > max.count ? h : max, heatmapData[0])

  return (
    <DashboardShell>
      <div className="rp-root">
        <div className="rp-page">

          <div className="rp-header">
            <div className="rp-header-left">
              <span className="rp-eyebrow">Reports</span>
              <h1 className="rp-title">Utilization Report</h1>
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
              <div className="report-summary-grid"
                style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                <div className="report-summary-item">
                  <div className="report-summary-label">Total Bookings</div>
                  <div className="report-summary-value">{totalBookings}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Total Revenue</div>
                  <div className="report-summary-value" style={{ fontSize: 22 }}>
                    {fmtMoney(totalRevenue)}
                  </div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Peak Hour</div>
                  <div className="report-summary-value">
                    {peakHour?.count > 0 ? peakHour.hour : '—'}
                  </div>
                  <div className="report-summary-sub">
                    {peakHour?.count > 0 ? `${peakHour.count} bookings` : ''}
                  </div>
                </div>
              </div>

              {/* Bookings by Facility */}
              <div className="report-chart-card">
                <div className="report-chart-title">Bookings by Facility</div>
                {facilityData.length > 0 ? (
                  <>
                    <div className="report-chart-wrapper">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={facilityData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis
                            dataKey="name"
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
                            dataKey="bookings"
                            name="Bookings"
                            fill="#0a0a0a"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="report-breakdown-list">
                      {data.bookingsByFacility.map((f) => (
                        <div key={f.facilityName} className="report-breakdown-item">
                          <div className="report-breakdown-left">
                            <span className="report-breakdown-label">{f.facilityName}</span>
                            <span className="report-breakdown-count">({f.facilityType})</span>
                          </div>
                          <div className="report-breakdown-right">
                            <span className="report-breakdown-value">
                              {f.totalBookings} bookings
                            </span>
                            <span className="report-breakdown-count">
                              {fmtMoney(f.totalRevenue)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <NoData label="No booking data for this period" />
                )}
              </div>

              {/* Peak Hours Heatmap */}
              <div className="report-chart-card">
                <div className="report-chart-title">Peak Hours Heatmap</div>

                <div className="heatmap-grid">
                  {heatmapData.map((item) => (
                    <div
                      key={item.hour}
                      className={`heatmap-cell heatmap-${getLevel(item.count)}`}
                      title={`${item.hour} — ${item.count} bookings`}
                    >
                      <span className="heatmap-cell-label">{item.hour}</span>
                      <span className="heatmap-cell-count">{item.count}</span>
                    </div>
                  ))}
                </div>

                <div className="heatmap-legend">
                  <span>Less</span>
                  {[0,1,2,3,4,5].map((level) => (
                    <div
                      key={level}
                      className={`heatmap-legend-swatch heatmap-${level}`}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default UtilizationReport