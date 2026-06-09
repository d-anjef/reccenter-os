import { useState, useEffect } from 'react'
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'
import DashboardShell    from '../../../components/layout/DashboardShell'
import ReportDateFilter  from '../components/ReportDateFilter'
import { CountTooltip }  from '../components/ReportTooltip'
import { ActivityIcon, EmptyChartIcon } from '../components/ReportIcons'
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

const NoData = ({ label }) => (
  <div className="report-no-data">
    <div className="report-no-data-icon"><EmptyChartIcon /></div>
    <div className="report-no-data-title">No data</div>
    <div className="report-no-data-desc">{label}</div>
  </div>
)

const AttendanceReport = () => {
  const defaults = getDefaultDates()

  const [from,    setFrom]    = useState(defaults.from)
  const [to,      setTo]      = useState(defaults.to)
  const [loading, setLoading] = useState(true)
  const [data,    setData]    = useState({
    attendanceByDay     : [],
    attendanceByFacility: [],
    totalAttendance     : 0,
  })

  useEffect(() => {
    setLoading(true)
    axiosInstance.get('/reports/attendance', { params: { from, to } })
      .then((res) => setData(res.data?.data ?? data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [from, to])

  const dailyData = data.attendanceByDay.map((d) => ({
    date : d._id,
    count: d.count,
  }))

  const facilityData = data.attendanceByFacility.map((d) => ({
    name : d.facilityName,
    count: d.count,
    type : d.facilityType,
  }))

  const avgPerDay = dailyData.length > 0
    ? Math.round(data.totalAttendance / dailyData.length)
    : 0

  return (
    <DashboardShell>
      <div className="rp-root">
        <div className="rp-page">

          <div className="rp-header">
            <div className="rp-header-left">
              <span className="rp-eyebrow">Reports</span>
              <h1 className="rp-title">Attendance Report</h1>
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
                  <div className="report-summary-label">Total Check-ins</div>
                  <div className="report-summary-value">{data.totalAttendance}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Avg per Day</div>
                  <div className="report-summary-value">{avgPerDay}</div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Facilities Used</div>
                  <div className="report-summary-value">
                    {data.attendanceByFacility.length}
                  </div>
                </div>
                <div className="report-summary-item">
                  <div className="report-summary-label">Days Tracked</div>
                  <div className="report-summary-value">{dailyData.length}</div>
                </div>
              </div>

              {/* Daily Trend */}
              <div className="report-chart-card">
                <div className="report-chart-title">Daily Attendance Trend</div>
                {dailyData.length > 0 ? (
                  <div className="report-chart-wrapper">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dailyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="date"
                          stroke="#d1d1d1"
                          fontSize={10}
                          tickLine={false}
                          angle={-30}
                          textAnchor="end"
                          height={50}
                        />
                        <YAxis
                          stroke="#d1d1d1"
                          fontSize={10}
                          tickLine={false}
                          allowDecimals={false}
                        />
                        <Tooltip content={<CountTooltip />} />
                        <Line
                          type="monotone"
                          dataKey="count"
                          name="Check-ins"
                          stroke="#0a0a0a"
                          strokeWidth={2}
                          dot={false}
                          activeDot={{ r: 4, fill: '#0a0a0a', strokeWidth: 0 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <NoData label="No attendance data for this period" />
                )}
              </div>

              {/* By Facility */}
              <div className="report-chart-card">
                <div className="report-chart-title">Attendance by Facility</div>
                {facilityData.length > 0 ? (
                  <>
                    <div className="report-chart-wrapper" style={{ height: 240 }}>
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
                            dataKey="count"
                            name="Check-ins"
                            fill="#0a0a0a"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="report-breakdown-list">
                      {facilityData.map((f) => (
                        <div key={f.name} className="report-breakdown-item">
                          <div className="report-breakdown-left">
                            <span className="report-breakdown-label">{f.name}</span>
                            <span className="report-breakdown-count">({f.type})</span>
                          </div>
                          <div className="report-breakdown-right">
                            <span className="report-breakdown-value">
                              {f.count} check-ins
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <NoData label="No facility data for this period" />
                )}
              </div>
            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default AttendanceReport