import { useState, useEffect, useCallback } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import axiosInstance  from '../../../services/axiosInstance'
import toast          from 'react-hot-toast'
import {
  QrCodeIcon, SearchIcon, CheckCircleIcon,
  ClockIcon, UsersIcon, AlertIcon,
  ListIcon, WalkInIcon,
} from '../components/AttendanceIcons'
import '../attendance.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit',
  }) : '—'

const getMethodClass = (method) => {
  if (method === 'qr')     return 'qr'
  if (method === 'manual') return 'manual'
  return 'walkin'
}

const getMethodIcon = (method) => {
  if (method === 'qr')     return <QrCodeIcon />
  if (method === 'manual') return <SearchIcon />
  return <WalkInIcon />
}

// ─── Main Component ───────────────────────────────────────────────────────────

const AttendancePage = () => {
  const [searchQuery,    setSearchQuery]    = useState('')
  const [facilityId,     setFacilityId]     = useState('')
  const [facilities,     setFacilities]     = useState([])
  const [recentCheckins, setRecentCheckins] = useState([])
  const [isChecking,     setIsChecking]     = useState(false)
  const [occupancy,      setOccupancy]      = useState(null)

  // Load facilities
  useEffect(() => {
    axiosInstance.get('/facilities?limit=50')
      .then((res) => {
        const list = res.data?.data?.facilities ?? []
        setFacilities(list)
        if (list.length > 0) setFacilityId(list[0]._id)
      })
      .catch(() => {})
  }, [])

  // Load today's check-ins
  const fetchRecent = useCallback(async () => {
    try {
      const today = new Date().toISOString().split('T')[0]
      const res   = await axiosInstance.get('/attendance', {
        params: { date: today, limit: 30 },
      })
      setRecentCheckins(res.data?.data?.attendance ?? [])
    } catch { /* ignore */ }
  }, [])

  useEffect(() => { fetchRecent() }, [fetchRecent])

  // Load occupancy when facility changes
  useEffect(() => {
    if (!facilityId) return
    axiosInstance.get(`/attendance/occupancy/${facilityId}`)
      .then((res) => setOccupancy(res.data?.data))
      .catch(() => setOccupancy(null))
  }, [facilityId])

  const handleManualCheckIn = async () => {
    if (!searchQuery.trim() || !facilityId) {
      toast.error('Enter member name/phone and select a facility')
      return
    }

    setIsChecking(true)
    try {
      const res = await axiosInstance.post('/attendance/manual-checkin', {
        searchQuery: searchQuery.trim(),
        facilityId,
      })
      toast.success('Check-in successful!')
      setSearchQuery('')

      const newRecord = res.data?.data
      if (newRecord) {
        setRecentCheckins((prev) => [newRecord, ...prev])
      }
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Check-in failed')
    } finally {
      setIsChecking(false)
    }
  }

  const handleCheckOut = async (attendanceId) => {
    try {
      await axiosInstance.patch(`/attendance/${attendanceId}/checkout`)
      toast.success('Checked out')
      setRecentCheckins((prev) =>
        prev.map((r) =>
          r._id === attendanceId ? { ...r, isCheckedOut: true } : r
        )
      )
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Check-out failed')
    }
  }

  // Occupancy calculations
  const occupancyPct = occupancy
    ? Math.round((occupancy.currentOccupancy / occupancy.capacity) * 100)
    : 0

  const occupancyLevel =
    occupancyPct < 60 ? 'low' :
    occupancyPct < 85 ? 'medium' : 'high'

  // KPI counts
  const totalToday   = recentCheckins.length
  const activeNow    = recentCheckins.filter((r) => !r.isCheckedOut).length
  const checkedOut   = recentCheckins.filter((r) => r.isCheckedOut).length

  return (
    <DashboardShell>
      <div className="at-root">
        <div className="at-page">

          {/* ── Header ── */}
          <div className="at-header">
            <div className="at-header-left">
              <span className="at-eyebrow">Staff</span>
              <h1 className="at-title">Attendance</h1>
              <p className="at-subtitle">
                Check in members via QR or manual search
              </p>
            </div>
          </div>

          {/* ── KPI Row ── */}
          <div className="at-kpi-row">
            <div className="at-kpi">
              <span className="at-kpi-label">Today's Check-ins</span>
              <span className="at-kpi-value">{totalToday}</span>
              <span className="at-kpi-sub">All methods</span>
            </div>
            <div className="at-kpi">
              <span className="at-kpi-label">Active Now</span>
              <span className="at-kpi-value">{activeNow}</span>
              <span className="at-kpi-sub">Still inside</span>
            </div>
            <div className="at-kpi">
              <span className="at-kpi-label">Checked Out</span>
              <span className="at-kpi-value">{checkedOut}</span>
              <span className="at-kpi-sub">Left today</span>
            </div>
          </div>

          {/* ── Two Column Layout ── */}
          <div className="attendance-layout">

            {/* ── Left Column ── */}
            <div>

              {/* QR Scanner Panel */}
              <div className="checkin-panel">
                <div className="checkin-panel-header">
                  <div className="checkin-panel-icon">
                    <QrCodeIcon />
                  </div>
                  <span className="checkin-panel-title">QR Scanner</span>
                </div>
                <div className="checkin-panel-body">
                  <div className="qr-scanner-area">
                    <QrCodeIcon className="qr-scanner-icon" />
                    <span className="qr-scanner-text">
                      Point camera at member's QR code
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--at-text-4)', margin: 0, textAlign: 'center' }}>
                    Use the QR Scanner tab in the sidebar for full-screen scanning
                  </p>
                </div>
              </div>

              {/* Manual Check-in Panel */}
              <div className="checkin-panel">
                <div className="checkin-panel-header">
                  <div className="checkin-panel-icon">
                    <SearchIcon />
                  </div>
                  <span className="checkin-panel-title">Manual Check-in</span>
                </div>
                <div className="checkin-panel-body">

                  {/* Facility selector */}
                  <div className="at-field">
                    <label className="at-label">Facility</label>
                    <select
                      className="at-input at-select"
                      value={facilityId}
                      onChange={(e) => setFacilityId(e.target.value)}
                    >
                      <option value="">Choose facility…</option>
                      {facilities.map((f) => (
                        <option key={f._id} value={f._id}>
                          {f.name} ({f.type})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Search input */}
                  <div className="at-field">
                    <label className="at-label">Member Search</label>
                    <input
                      type="text"
                      className="at-input"
                      placeholder="Name, email, or phone…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleManualCheckIn()}
                    />
                  </div>

                  {/* Check-in button */}
                  <button
                    className="at-btn at-btn-primary"
                    onClick={handleManualCheckIn}
                    disabled={isChecking || !searchQuery.trim() || !facilityId}
                  >
                    <CheckCircleIcon />
                    {isChecking ? 'Checking in…' : 'Check In Member'}
                  </button>

                  {/* Occupancy indicator */}
                  {occupancy && (
                    <div className="occupancy-wrap">
                      <div className="occupancy-header">
                        <span className="occupancy-label">
                          {occupancy.facilityName}
                        </span>
                        <span className="occupancy-count">
                          {occupancy.currentOccupancy} / {occupancy.capacity}
                        </span>
                      </div>

                      <div className="occupancy-track">
                        <div
                          className={`occupancy-fill ${occupancyLevel}`}
                          style={{ width: `${Math.min(occupancyPct, 100)}%` }}
                        />
                      </div>

                      <div className="occupancy-sub">
                        <UsersIcon />
                        {occupancyPct}% capacity · {occupancyLevel} occupancy
                      </div>

                      {occupancy.isFull && (
                        <div className="occupancy-full">
                          <AlertIcon />
                          Facility is at full capacity
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>

            </div>

            {/* ── Right Column — Today's Records ── */}
            <div className="checkin-panel" style={{ margin: 0 }}>
              <div className="checkin-panel-header">
                <div className="checkin-panel-icon">
                  <ListIcon />
                </div>
                <span className="checkin-panel-title">
                  Today's Check-ins
                </span>
                {totalToday > 0 && (
                  <span style={{
                    marginLeft    : 'auto',
                    fontSize      : 11,
                    fontWeight    : 700,
                    padding       : '2px 8px',
                    borderRadius  : 100,
                    background    : 'var(--at-bg-raised)',
                    color         : 'var(--at-text-4)',
                    border        : '1px solid var(--at-border)',
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {totalToday}
                  </span>
                )}
              </div>

              {recentCheckins.length > 0 ? (
                <div className="attendance-list">
                  {recentCheckins.map((record, i) => (
                    <div
                      key={record._id}
                      className="attendance-item"
                      style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                    >
                      {/* Method icon */}
                      <div className={`attendance-method-icon ${getMethodClass(record.method)}`}>
                        {getMethodIcon(record.method)}
                      </div>

                      {/* Member info */}
                      <div className="attendance-item-info">
                        <div className="attendance-item-name">
                          {record.memberId?.name ?? 'Unknown Member'}
                        </div>
                        <div className="attendance-item-meta">
                          {record.facilityId?.name ?? ''}
                          {record.method && ` · ${record.method}`}
                        </div>
                      </div>

                      {/* Time */}
                      <div className="attendance-item-time">
                        {fmtTime(record.checkInTime)}
                      </div>

                      {/* Action */}
                      {!record.isCheckedOut ? (
                        <button
                          className="at-btn at-btn-ghost"
                          onClick={() => handleCheckOut(record._id)}
                          title="Check out"
                        >
                          <ArrowLeftIcon />
                          Out
                        </button>
                      ) : (
                        <span className="at-out-badge">Out</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="at-empty" style={{ padding: '40px 24px' }}>
                  <div className="at-empty-icon"><ListIcon /></div>
                  <div className="at-empty-title">No check-ins yet</div>
                  <div className="at-empty-desc">
                    Check-ins will appear here as members arrive today.
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

// ArrowLeftIcon inline since it's only used here for checkout
const ArrowLeftIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
    style={{ width: 13, height: 13 }}>
    <path d="M9 14l-4-4 4-4M5 10h14" />
  </svg>
)

export default AttendancePage