import { useState, useEffect, useCallback } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import axiosInstance  from '../../../services/axiosInstance'
import {
  QrIcon, SearchCheckIcon, WalkInIcon,
  UsersIcon, ListIcon, CheckCircleIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit',
  }) : '—'

const getMethodConfig = (method) => {
  if (method === 'qr')     return { cls: 'qr',     Icon: QrIcon }
  if (method === 'manual') return { cls: 'manual', Icon: SearchCheckIcon }
  return                          { cls: 'walkin', Icon: WalkInIcon }
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TodayCheckins = () => {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const today = new Date().toISOString().split('T')[0]
      const res   = await axiosInstance.get('/attendance', {
        params: { date: today, limit: 100 },
      })
      setRecords(res.data?.data?.attendance ?? [])
    } catch {
      setRecords([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(load, 30_000)
    return () => clearInterval(interval)
  }, [load])

  // Stats
  const total    = records.length
  const activeIn = records.filter((r) => !r.isCheckedOut).length
  const byMethod = records.reduce((acc, r) => {
    acc[r.method] = (acc[r.method] ?? 0) + 1
    return acc
  }, {})

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          {/* Header */}
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Today's Check-ins</h1>
              <p className="st-subtitle">
                Live feed · auto-refreshes every 30 seconds
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="st-checkins-stats">
            <div className="st-checkins-stat">
              <span className="st-checkins-stat-label">Total Today</span>
              <span className="st-checkins-stat-value">{total}</span>
            </div>
            <div className="st-checkins-stat">
              <span className="st-checkins-stat-label">Currently Inside</span>
              <span className="st-checkins-stat-value">{activeIn}</span>
            </div>
            <div className="st-checkins-stat">
              <span className="st-checkins-stat-label">QR Scans</span>
              <span className="st-checkins-stat-value">{byMethod.qr ?? 0}</span>
            </div>
          </div>

          {/* List */}
          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2,3,4].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 60}ms`, height: 56 }}
                />
              ))}
            </div>
          ) : records.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><ListIcon /></div>
              <h3>No check-ins yet today</h3>
              <p>Check-ins will appear here in real-time as members arrive</p>
            </div>
          ) : (
            <div className="st-checkins-list">
              {records.map((r, i) => {
                const method = getMethodConfig(r.method)
                return (
                  <div
                    key={r._id}
                    className="st-checkin-row"
                    style={{ animationDelay: `${Math.min(i * 20, 300)}ms` }}
                  >
                    {/* Method icon */}
                    <div className={`st-checkin-method ${method.cls}`}>
                      <method.Icon />
                    </div>

                    {/* Info */}
                    <div className="st-checkin-info">
                      <div className="st-checkin-name">
                        {r.memberId?.name ?? 'Walk-in'}
                      </div>
                      <div className="st-checkin-meta">
                        {r.facilityId?.name ?? 'Facility'}
                        {' · '}
                        {r.isCheckedOut ? (
                          <span style={{ color: 'var(--st-text-4)' }}>Checked out</span>
                        ) : (
                          <span style={{ color: 'var(--st-green)' }}>Active</span>
                        )}
                      </div>
                    </div>

                    {/* Time */}
                    <div className="st-checkin-time">
                      {fmtTime(r.checkInTime)}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default TodayCheckins