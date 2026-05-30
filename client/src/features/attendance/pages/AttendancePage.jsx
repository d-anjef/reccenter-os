import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../attendance.styles.css'

const AttendancePage = () => {
  const [searchQuery, setSearchQuery]       = useState('')
  const [facilityId, setFacilityId]         = useState('')
  const [facilities, setFacilities]         = useState([])
  const [recentCheckins, setRecentCheckins] = useState([])
  const [isChecking, setIsChecking]         = useState(false)
  const [occupancy, setOccupancy]           = useState(null)

  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const response = await axiosInstance.get('/facilities?limit=50')
        setFacilities(response.data?.data?.facilities ?? [])
      } catch { /* ignore */ }
    }
    fetchFacilities()
  }, [])

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        const today    = new Date().toISOString().split('T')[0]
        const response = await axiosInstance.get('/attendance', { params: { date: today, limit: 20 } })
        setRecentCheckins(response.data?.data?.attendance ?? [])
      } catch { /* ignore */ }
    }
    fetchRecent()
  }, [])

  useEffect(() => {
    if (!facilityId) return
    const fetchOccupancy = async () => {
      try {
        const response = await axiosInstance.get('/attendance/occupancy/' + facilityId)
        setOccupancy(response.data?.data)
      } catch { setOccupancy(null) }
    }
    fetchOccupancy()
  }, [facilityId])

  const handleManualCheckIn = async () => {
    if (!searchQuery.trim() || !facilityId) {
      toast.error('Enter member name/phone and select facility')
      return
    }

    setIsChecking(true)
    try {
      const response = await axiosInstance.post('/attendance/manual-checkin', {
        searchQuery: searchQuery.trim(),
        facilityId,
      })
      toast.success('Check-in successful!')
      setSearchQuery('')

      const newRecord = response.data?.data
      if (newRecord) setRecentCheckins((prev) => [newRecord, ...prev])
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Check-in failed')
    } finally {
      setIsChecking(false)
    }
  }

  const handleCheckOut = async (attendanceId) => {
    try {
      await axiosInstance.patch('/attendance/' + attendanceId + '/checkout')
      toast.success('Checked out')
      setRecentCheckins((prev) =>
        prev.map((r) => r._id === attendanceId ? { ...r, isCheckedOut: true } : r)
      )
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Check-out failed')
    }
  }

  const occupancyPercent = occupancy
    ? Math.round((occupancy.currentOccupancy / occupancy.capacity) * 100)
    : 0

  const occupancyLevel = occupancyPercent < 60 ? 'low' : occupancyPercent < 85 ? 'medium' : 'high'

  const formatTime = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
      </div>

      <div className="attendance-layout">

        {/* ── Left: Check-in Panel ───────────────────────────────────────────── */}
        <div>
          {/* QR Scanner */}
          <div className="checkin-panel mb-4">
            <div className="checkin-panel-title">📱 QR Scanner</div>
            <div className="qr-scanner-area">📷</div>
            <p className="text-sm text-muted text-center">
              Point camera at member&apos;s QR code to check in
            </p>
          </div>

          {/* Manual Check-in */}
          <div className="checkin-panel">
            <div className="checkin-panel-title">🔍 Manual Check-in</div>

            <div className="form-group mb-4">
              <label className="form-label">Select Facility</label>
              <select
                className="form-input"
                value={facilityId}
                onChange={(e) => setFacilityId(e.target.value)}
                style={{ background: 'var(--color-surface-2)' }}
              >
                <option value="">Choose facility...</option>
                {facilities.map((f) => (
                  <option key={f._id} value={f._id}>{f.name} ({f.type})</option>
                ))}
              </select>
            </div>

            <input
              type="text"
              className="manual-search-input"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualCheckIn()}
            />

            <button
              className="btn btn-primary btn-full"
              onClick={handleManualCheckIn}
              disabled={isChecking || !searchQuery.trim() || !facilityId}
            >
              {isChecking ? 'Checking in...' : '✓ Check In Member'}
            </button>

            {/* Occupancy */}
            {occupancy && (
              <div className="occupancy-bar-wrapper">
                <div className="occupancy-label">
                  <span className="occupancy-label-text">
                    {occupancy.facilityName} Occupancy
                  </span>
                  <span className="occupancy-label-count">
                    {occupancy.currentOccupancy} / {occupancy.capacity}
                  </span>
                </div>
                <div className="occupancy-bar">
                  <div
                    className={'occupancy-bar-fill ' + occupancyLevel}
                    style={{ width: occupancyPercent + '%' }}
                  />
                </div>
                {occupancy.isFull && (
                  <p className="text-xs mt-4" style={{ color: 'var(--color-danger)' }}>
                    ⚠️ Facility is at full capacity
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Today's Records ─────────────────────────────────────────── */}
        <div>
          <div className="checkin-panel">
            <div className="checkin-panel-title">📋 Today&apos;s Check-ins</div>

            {recentCheckins.length > 0 ? (
              <div className="attendance-list">
                {recentCheckins.map((record) => (
                  <div key={record._id} className="attendance-item">
                    <div className={'attendance-item-icon ' + record.method}>
                      {record.method === 'qr' ? '📱' : record.method === 'manual' ? '🔍' : '🚶'}
                    </div>
                    <div className="attendance-item-info">
                      <div className="attendance-item-name">
                        {record.memberId?.name ?? 'Unknown'}
                      </div>
                      <div className="attendance-item-meta">
                        {record.facilityId?.name ?? ''} • {record.method}
                      </div>
                    </div>
                    <div className="attendance-item-time">
                      {formatTime(record.checkInTime)}
                    </div>
                    {!record.isCheckedOut ? (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCheckOut(record._id)}
                        title="Check out"
                      >
                        ↩
                      </button>
                    ) : (
                      <span className="badge badge-muted">Out</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-6">
                <p className="text-muted text-sm">No check-ins today</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default AttendancePage