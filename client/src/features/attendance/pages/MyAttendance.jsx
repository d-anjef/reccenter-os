import { useState, useEffect } from 'react'
import DashboardShell           from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import {
  CalendarIcon, ClockIcon, ListIcon,
  QrCodeIcon, SearchIcon, WalkInIcon,
  CheckCircleIcon,
} from '../components/AttendanceIcons'
import '../attendance.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric',
  }) : '—'

const fmtDay = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { weekday: 'short' }) : ''

const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  }) : '—'

const calcDuration = (checkIn, checkOut) => {
  if (!checkIn || !checkOut) return null
  const mins = Math.round(
    (new Date(checkOut) - new Date(checkIn)) / 60000
  )
  if (mins < 60) return `${mins}m`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

const getMethodConfig = (method) => {
  if (method === 'qr')     return { cls: 'at-badge-qr',     Icon: QrCodeIcon,  label: 'QR Scan' }
  if (method === 'manual') return { cls: 'at-badge-manual', Icon: SearchIcon,  label: 'Manual'  }
  return                          { cls: 'at-badge-walkin', Icon: WalkInIcon,  label: 'Walk-in' }
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const TableSkeleton = () => (
  <div className="at-table-wrap">
    <div className="at-skel-rows">
      {[0,1,2,3,4].map((i) => (
        <div
          key={i}
          className="at-skel-row"
          style={{ animationDelay: `${i * 60}ms` }}
        />
      ))}
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const MyAttendance = () => {
  const [records,   setRecords]   = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    axiosInstance.get('/attendance', { params: { limit: 50 } })
      .then((res) => setRecords(res.data?.data?.attendance ?? []))
      .catch(() => setRecords([]))
      .finally(() => setIsLoading(false))
  }, [])

  // Summary stats
  const totalVisits  = records.length
  const thisMonth    = records.filter((r) => {
    const d = new Date(r.checkInTime)
    const now = new Date()
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  }).length

  const avgDuration = (() => {
    const withDuration = records.filter((r) => r.checkOutTime)
    if (!withDuration.length) return null
    const totalMins = withDuration.reduce((s, r) => {
      return s + Math.round(
        (new Date(r.checkOutTime) - new Date(r.checkInTime)) / 60000
      )
    }, 0)
    const avg = Math.round(totalMins / withDuration.length)
    return avg < 60 ? `${avg}m` : `${Math.floor(avg/60)}h ${avg%60}m`
  })()

  return (
    <DashboardShell>
      <div className="at-root">
        <div className="at-page">

          {/* ── Header ── */}
          <div className="at-header">
            <div className="at-header-left">
              <span className="at-eyebrow">My Account</span>
              <h1 className="at-title">Attendance History</h1>
              <p className="at-subtitle">Your facility visit log</p>
            </div>
          </div>

          {/* ── KPI Row ── */}
          {!isLoading && records.length > 0 && (
            <div className="at-kpi-row">
              <div className="at-kpi">
                <span className="at-kpi-label">Total Visits</span>
                <span className="at-kpi-value">{totalVisits}</span>
                <span className="at-kpi-sub">All time</span>
              </div>
              <div className="at-kpi">
                <span className="at-kpi-label">This Month</span>
                <span className="at-kpi-value">{thisMonth}</span>
                <span className="at-kpi-sub">Visits</span>
              </div>
              <div className="at-kpi">
                <span className="at-kpi-label">Avg Duration</span>
                <span className="at-kpi-value" style={{ fontSize: 20 }}>
                  {avgDuration ?? '—'}
                </span>
                <span className="at-kpi-sub">Per session</span>
              </div>
            </div>
          )}

          {/* ── Table ── */}
          {isLoading ? (
            <TableSkeleton />
          ) : records.length > 0 ? (
            <div className="at-table-wrap">
              <div style={{ overflowX: 'auto' }}>
                <table className="at-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Facility</th>
                      <th>Check In</th>
                      <th>Check Out</th>
                      <th>Duration</th>
                      <th>Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record, i) => {
                      const method   = getMethodConfig(record.method)
                      const duration = calcDuration(
                        record.checkInTime,
                        record.checkOutTime
                      )
                      const isActive = !record.checkOutTime

                      return (
                        <tr
                          key={record._id}
                          style={{ animationDelay: `${Math.min(i * 25, 300)}ms` }}
                        >
                          {/* Date */}
                          <td>
                            <div className="at-date-cell">
                              <span className="at-date-main">
                                {fmtDate(record.checkInTime)}
                              </span>
                              <span className="at-date-day">
                                {fmtDay(record.checkInTime)}
                              </span>
                            </div>
                          </td>

                          {/* Facility */}
                          <td>
                            <span style={{
                              fontSize     : 13,
                              fontWeight   : 500,
                              color        : 'var(--at-text)',
                              letterSpacing: '-0.01em',
                            }}>
                              {record.facilityId?.name ?? '—'}
                            </span>
                          </td>

                          {/* Check In time */}
                          <td>
                            <span className="at-time">
                              {fmtTime(record.checkInTime)}
                            </span>
                          </td>

                          {/* Check Out */}
                          <td>
                            {isActive ? (
                              <span className="at-active-badge">
                                Active
                              </span>
                            ) : (
                              <span className="at-time">
                                {fmtTime(record.checkOutTime)}
                              </span>
                            )}
                          </td>

                          {/* Duration */}
                          <td>
                            <span className="at-duration">
                              {duration ?? (isActive ? 'In progress' : '—')}
                            </span>
                          </td>

                          {/* Method */}
                          <td>
                            <span className={`at-method-badge ${method.cls}`}>
                              <method.Icon />
                              {method.label}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="at-empty">
              <div className="at-empty-icon"><CheckCircleIcon /></div>
              <div className="at-empty-title">No attendance records</div>
              <div className="at-empty-desc">
                Your check-in history will appear here after your first visit.
              </div>
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MyAttendance