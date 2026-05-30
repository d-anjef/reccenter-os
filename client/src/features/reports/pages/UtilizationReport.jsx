import { useState, useEffect } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import DashboardShell         from '../../../components/layout/DashboardShell'
import ReportDateFilter       from '../components/ReportDateFilter'
import axiosInstance           from '../../../services/axiosInstance'
import '../reports.styles.css'

const getDefaultDates = () => {
  const to   = new Date()
  const from = new Date()
  from.setDate(from.getDate() - 30)
  return { from: from.toISOString().split('T')[0], to: to.toISOString().split('T')[0] }
}

const UtilizationReport = () => {
  const defaults = getDefaultDates()

  const [from, setFrom]         = useState(defaults.from)
  const [to, setTo]             = useState(defaults.to)
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData]         = useState({
    bookingsByFacility: [],
    hourlyHeatmap     : [],
  })

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true)
      try {
        const response = await axiosInstance.get('/reports/utilization', {
          params: { from, to },
        })
        setData(response.data?.data ?? { bookingsByFacility: [], hourlyHeatmap: [] })
      } catch {
        setData({ bookingsByFacility: [], hourlyHeatmap: [] })
      } finally {
        setIsLoading(false)
      }
    }
    fetchReport()
  }, [from, to])

  const facilityChartData = data.bookingsByFacility.map((item) => ({
    name    : item.facilityName,
    bookings: item.totalBookings,
    revenue : item.totalRevenue,
  }))

  const heatmapData = Array.from({ length: 24 }, (_, hour) => {
    const hourStr = hour.toString().padStart(2, '0')
    const match   = data.hourlyHeatmap.find((h) => h._id === hourStr)
    return {
      hour : hourStr + ':00',
      count: match?.count ?? 0,
    }
  })

  const maxHeatmapCount = Math.max(...heatmapData.map((h) => h.count), 1)

  const getHeatmapLevel = (count) => {
    if (count === 0) return 0
    const ratio = count / maxHeatmapCount
    if (ratio < 0.2) return 1
    if (ratio < 0.4) return 2
    if (ratio < 0.6) return 3
    if (ratio < 0.8) return 4
    return 5
  }

  const totalBookings = data.bookingsByFacility.reduce(
    (sum, f) => sum + (f.totalBookings ?? 0), 0
  )

  const totalRevenue = data.bookingsByFacility.reduce(
    (sum, f) => sum + (f.totalRevenue ?? 0), 0
  )

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Utilization Report</h1>
      </div>

      <ReportDateFilter
        from={from}
        to={to}
        onFromChange={setFrom}
        onToChange={setTo}
      />

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="report-summary-grid">
            <div className="report-summary-item">
              <div className="report-summary-label">Total Bookings</div>
              <div className="report-summary-value">{totalBookings}</div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Total Revenue</div>
              <div className="report-summary-value" style={{ color: 'var(--color-primary-light)' }}>
                Rs. {totalRevenue.toLocaleString()}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Active Facilities</div>
              <div className="report-summary-value">{data.bookingsByFacility.length}</div>
            </div>
          </div>

          {/* Bookings by Facility Chart */}
          <div className="report-chart-card">
            <div className="report-chart-title">Bookings by Facility</div>
            {facilityChartData.length > 0 ? (
              <div className="report-chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={facilityChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#273449" />
                    <XAxis
                      dataKey="name"
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                    />
                    <Bar dataKey="bookings" name="Bookings" fill="#0f766e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="report-no-data">
                <div className="report-no-data-icon">📊</div>
                <p>No booking data for this period</p>
              </div>
            )}
          </div>

          {/* Hourly Heatmap */}
          <div className="report-chart-card">
            <div className="report-chart-title">Peak Hours Heatmap</div>
            <div className="heatmap-grid">
              {heatmapData.map((item) => (
                <div
                  key={item.hour}
                  className={'heatmap-cell heatmap-' + getHeatmapLevel(item.count)}
                  title={item.hour + ' — ' + item.count + ' bookings'}
                >
                  <span className="heatmap-cell-label">{item.hour}</span>
                  {item.count}
                </div>
              ))}
            </div>
            <div className="flex items-center flex-gap-3 mt-4" style={{ justifyContent: 'center' }}>
              <span className="text-xs text-muted">Less</span>
              {[0, 1, 2, 3, 4, 5].map((level) => (
                <div
                  key={level}
                  className={'heatmap-' + level}
                  style={{ width: 16, height: 16, borderRadius: 3 }}
                />
              ))}
              <span className="text-xs text-muted">More</span>
            </div>
          </div>

          {/* Facility Breakdown */}
          <div className="report-chart-card">
            <div className="report-chart-title">Facility Breakdown</div>
            <div className="report-breakdown-list">
              {data.bookingsByFacility.map((facility) => (
                <div key={facility.facilityName} className="report-breakdown-item">
                  <div>
                    <span className="report-breakdown-label">{facility.facilityName}</span>
                    <span className="report-breakdown-count">
                      ({facility.facilityType})
                    </span>
                  </div>
                  <div>
                    <span className="report-breakdown-value">
                      {facility.totalBookings} bookings
                    </span>
                    <span className="report-breakdown-count">
                      • Rs. {facility.totalRevenue?.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  )
}

export default UtilizationReport