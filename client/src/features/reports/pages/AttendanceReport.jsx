import { useState, useEffect } from 'react'
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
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

const AttendanceReport = () => {
  const defaults = getDefaultDates()

  const [from, setFrom]         = useState(defaults.from)
  const [to, setTo]             = useState(defaults.to)
  const [isLoading, setIsLoading] = useState(true)
  const [data, setData]         = useState({
    attendanceByDay     : [],
    attendanceByFacility: [],
    totalAttendance     : 0,
  })

  useEffect(() => {
    const fetchReport = async () => {
      setIsLoading(true)
      try {
        const response = await axiosInstance.get('/reports/attendance', {
          params: { from, to },
        })
        setData(response.data?.data ?? {
          attendanceByDay: [], attendanceByFacility: [], totalAttendance: 0,
        })
      } catch {
        setData({ attendanceByDay: [], attendanceByFacility: [], totalAttendance: 0 })
      } finally {
        setIsLoading(false)
      }
    }
    fetchReport()
  }, [from, to])

  const dailyChartData = data.attendanceByDay.map((item) => ({
    date : item._id,
    count: item.count,
  }))

  const facilityChartData = data.attendanceByFacility.map((item) => ({
    name : item.facilityName,
    count: item.count,
    type : item.facilityType,
  }))

  const avgPerDay = dailyChartData.length > 0
    ? Math.round(data.totalAttendance / dailyChartData.length)
    : 0

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Attendance Report</h1>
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
              <div className="report-summary-label">Total Check-ins</div>
              <div className="report-summary-value" style={{ color: 'var(--color-primary-light)' }}>
                {data.totalAttendance}
              </div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Avg per Day</div>
              <div className="report-summary-value">{avgPerDay}</div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Facilities Used</div>
              <div className="report-summary-value">{data.attendanceByFacility.length}</div>
            </div>
            <div className="report-summary-item">
              <div className="report-summary-label">Days Tracked</div>
              <div className="report-summary-value">{dailyChartData.length}</div>
            </div>
          </div>

          {/* Daily Trend */}
          <div className="report-chart-card">
            <div className="report-chart-title">Daily Attendance Trend</div>
            {dailyChartData.length > 0 ? (
              <div className="report-chart-wrapper">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#273449" />
                    <XAxis
                      dataKey="date"
                      stroke="#475569"
                      fontSize={10}
                      tickLine={false}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis
                      stroke="#475569"
                      fontSize={11}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="count"
                      name="Check-ins"
                      stroke="#14b8a6"
                      strokeWidth={2}
                      dot={{ fill: '#14b8a6', strokeWidth: 0, r: 3 }}
                      activeDot={{ fill: '#14b8a6', strokeWidth: 0, r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="report-no-data">
                <div className="report-no-data-icon">✅</div>
                <p>No attendance data for this period</p>
              </div>
            )}
          </div>

          {/* By Facility */}
          <div className="report-chart-card">
            <div className="report-chart-title">Attendance by Facility</div>
            {facilityChartData.length > 0 ? (
              <>
                <div className="report-chart-wrapper" style={{ height: '260px' }}>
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
                        allowDecimals={false}
                      />
                      <Tooltip
                        contentStyle={{
                          background: 'var(--color-surface)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '8px',
                          fontSize: '13px',
                        }}
                      />
                      <Bar
                        dataKey="count"
                        name="Check-ins"
                        fill="#0f766e"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="report-breakdown-list">
                  {facilityChartData.map((facility) => (
                    <div key={facility.name} className="report-breakdown-item">
                      <div>
                        <span className="report-breakdown-label">{facility.name}</span>
                        <span className="report-breakdown-count">({facility.type})</span>
                      </div>
                      <span className="report-breakdown-value">{facility.count} check-ins</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="report-no-data">
                <p className="text-muted text-sm">No facility attendance data</p>
              </div>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  )
}

export default AttendanceReport