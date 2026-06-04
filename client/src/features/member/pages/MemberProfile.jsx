import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../../../context/AuthContext'
import DashboardShell from '../../../components/layout/DashboardShell'
import axiosInstance from '../../../services/axiosInstance'
import EditProfileModal from '../components/EditProfileModal'
import './MemberProfile.css'

const FACILITY_ICONS = {
  futsal: '⚽',
  swimming: '🏊',
  gym: '💪',
  cardio: '🏃',
  zumba: '💃',
}

const MemberProfile = () => {
  const { user, refreshUser } = useAuth()
  const [memberships, setMemberships] = useState([])
  const [attendance, setAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [showEditModal, setShowEditModal] = useState(false)
  const [qrFullscreen, setQrFullscreen] = useState(false)
  const qrRef = useRef(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
  setLoading(true)
  try {
    const [membershipsRes, attendanceRes] = await Promise.allSettled([
      axiosInstance.get('/memberships/me').catch(() => ({})), // placeholder if not built
      axiosInstance.get('/attendance', { params: { limit: 30 } }),
    ])

    if (membershipsRes.status === 'fulfilled') {
      const data = membershipsRes.value.data?.data
      setMemberships(Array.isArray(data?.memberships) ? data.memberships : Array.isArray(data) ? data : [])
    }

    if (attendanceRes.status === 'fulfilled') {
      const data = attendanceRes.value.data?.data
      setAttendance(Array.isArray(data?.attendance) ? data.attendance : [])
    }
  } catch (error) {
    console.error('Failed to fetch profile data:', error)
  } finally {
    setLoading(false)
  }
}

  const handleDownloadQR = () => {
    const svg = qrRef.current?.querySelector('svg')
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      canvas.width = 512
      canvas.height = 512
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, 512, 512)

      const pngUrl = canvas.toDataURL('image/png')
      const link = document.createElement('a')
      link.download = `${user?.name?.replace(/\s+/g, '-') || 'member'}-qr.png`
      link.href = pngUrl
      link.click()
    }

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

 const qrValue = user?._id && user?.centerId
  ? JSON.stringify({
      userId: user._id,
      centerId: user.centerId,
      type: 'member_checkin',
    })
  : ''
  const initials = user?.name
    ?.split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'M'

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })

  const memberSince = user?.createdAt ? formatDate(user.createdAt) : '—'

  const activeMemberships = memberships.filter(
    (m) => m.status === 'active' || (m.expiryDate && new Date(m.expiryDate) > new Date())
  )

  return (
    <DashboardShell>
      <div className="profile-page">
        {/* Header */}
        <div className="prf-header">
          <div>
            <h1 className="prf-title">My Profile</h1>
            <p className="prf-subtitle">Manage your account & view your check-in QR</p>
          </div>
          <button onClick={() => setShowEditModal(true)} className="prf-edit-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit Profile
          </button>
        </div>

        {/* Top grid: Profile + QR */}
        <div className="prf-grid">
          {/* Profile Info */}
          <div className="prf-card">
            <div className="prf-card-head">
              <span className="prf-accent" />
              <h2>Personal Information</h2>
            </div>
            <div className="prf-card-body">
              <div className="prf-avatar-row">
                <div className="prf-avatar">{initials}</div>
                <div>
                  <h3 className="prf-name">{user?.name || 'Member'}</h3>
                  <p className="prf-since">Member since {memberSince}</p>
                </div>
              </div>

              <div className="prf-info-list">
                <InfoRow icon="✉️" label="Email" value={user?.email || '—'} />
                <InfoRow icon="📱" label="Phone" value={user?.phone || 'Not provided'} />
                <InfoRow
                  icon="🆔"
                  label="Member ID"
                  value={<code className="prf-code">{user?._id?.slice(-8).toUpperCase()}</code>}
                />
                <InfoRow
                  icon="✅"
                  label="Status"
                  value={
                    <span className={`prf-pill ${user?.status === 'approved' ? 'on' : 'off'}`}>
                      {user?.status === 'approved' ? 'Active' : user?.status || 'Pending'}
                    </span>
                  }
                />
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="prf-qr-card">
            <div className="prf-qr-head">
              <div>
                <h2>Check-in QR Code</h2>
                <p>Show this at the counter</p>
              </div>
              <button onClick={() => setQrFullscreen(true)} className="prf-qr-expand" title="Fullscreen">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              </button>
            </div>

            <div className="prf-qr-box" ref={qrRef}>
              {qrValue ? (
                <QRCodeSVG
                  value={qrValue}
                  size={200}
                  level="H"
                  includeMargin={false}
                  fgColor="#0f172a"
                />
              ) : (
                <div className="prf-qr-skeleton" />
              )}
            </div>

            <div className="prf-qr-id">
              <span>ID:</span>
              <code>{user?._id?.slice(-12).toUpperCase() || '—'}</code>
            </div>

            <button onClick={handleDownloadQR} className="prf-qr-download">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download QR
            </button>
          </div>
        </div>

        {/* Memberships */}
        <section className="prf-section">
          <div className="prf-section-head">
            <h2 className="prf-section-title">Active Memberships</h2>
            {activeMemberships.length === 0 && (
              <Link to="/member/plans" className="prf-section-link">
                Browse plans →
              </Link>
            )}
          </div>

          {loading ? (
            <div className="prf-skeleton-grid">
              {[1, 2].map((i) => (
                <div key={i} className="prf-skel-card" />
              ))}
            </div>
          ) : activeMemberships.length > 0 ? (
            <div className="prf-membership-grid">
              {activeMemberships.map((m, i) => {
                const expiryDate = new Date(m.expiryDate)
                const daysLeft = Math.ceil((expiryDate - new Date()) / (1000 * 60 * 60 * 24))
                const isExpiringSoon = daysLeft <= 7

                return (
                  <div key={m._id || i} className={`prf-membership ${isExpiringSoon ? 'expiring' : ''}`}>
                    <div className="prf-membership-head">
                      <div className="prf-membership-icon">
                        {FACILITY_ICONS[m.facilityType] || '🏋️'}
                      </div>
                      <div>
                        <h3>{m.facilityName || m.facilityType?.toUpperCase() || 'Membership'}</h3>
                        <span className="prf-membership-type">
                          {m.type || 'Monthly'}
                        </span>
                      </div>
                    </div>

                    <div className="prf-membership-body">
                      <div className="prf-membership-row">
                        <span>Started</span>
                        <strong>{formatDate(m.startDate)}</strong>
                      </div>
                      <div className="prf-membership-row">
                        <span>Expires</span>
                        <strong>{formatDate(m.expiryDate)}</strong>
                      </div>
                      <div className={`prf-membership-days ${isExpiringSoon ? 'warn' : ''}`}>
                        {daysLeft > 0
                          ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`
                          : 'Expired'}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="prf-empty">
              <div className="prf-empty-icon">🎟️</div>
              <h3>No active memberships</h3>
              <p>Get a membership to unlock unlimited access</p>
              <Link to="/member/plans" className="prf-edit-btn">
                View Plans
              </Link>
            </div>
          )}
        </section>

        {/* Attendance */}
        <section className="prf-section">
          <div className="prf-section-head">
            <h2 className="prf-section-title">Recent Attendance</h2>
            <span className="prf-section-meta">{attendance.length} visit{attendance.length === 1 ? '' : 's'}</span>
          </div>

          {loading ? (
            <div className="prf-skeleton-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="prf-skel-row" />
              ))}
            </div>
          ) : attendance.length > 0 ? (
            <div className="prf-attendance-wrap">
              <table className="prf-attendance">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Facility</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((a, i) => (
                    <tr key={a._id || i}>
                      <td className="prf-att-date">{formatDate(a.date || a.checkInTime)}</td>
                      <td>
                        <div className="prf-att-facility">
                          <span className="prf-att-icon">
                            {FACILITY_ICONS[a.facilityType] || '🏟️'}
                          </span>
                          {a.facilityName || a.facilityType || 'Facility'}
                        </div>
                      </td>
                      <td>
                        <span className="prf-att-time">
                          {a.checkInTime ? new Date(a.checkInTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </span>
                      </td>
                      <td>
                        <span className="prf-att-time">
                          {a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '—'}
                        </span>
                      </td>
                      <td>{a.duration ? `${a.duration} min` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="prf-empty">
              <div className="prf-empty-icon">📋</div>
              <h3>No attendance history yet</h3>
              <p>Your visits will appear here after you check in</p>
            </div>
          )}
        </section>

        {/* Edit Modal */}
        {showEditModal && (
          <EditProfileModal
            user={user}
            onClose={() => setShowEditModal(false)}
            onSuccess={() => {
              setShowEditModal(false)
              refreshUser?.()
            }}
          />
        )}

        {/* QR Fullscreen */}
        {qrFullscreen && (
          <div className="prf-qr-fullscreen" onClick={() => setQrFullscreen(false)}>
            <div className="prf-qr-fullscreen-card" onClick={(e) => e.stopPropagation()}>
              <button className="prf-qr-fullscreen-close" onClick={() => setQrFullscreen(false)}>
                ×
              </button>
              <h2>{user?.name}</h2>
              <p className="prf-qr-fullscreen-sub">Show this to the staff</p>
              <div className="prf-qr-fullscreen-box">
                <QRCodeSVG value={qrValue} size={320} level="H" fgColor="#0f172a" />
              </div>
              <div className="prf-qr-id">
                <span>ID:</span>
                <code>{user?._id?.slice(-12).toUpperCase()}</code>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

const InfoRow = ({ icon, label, value }) => (
  <div className="prf-info-row">
    <span className="prf-info-icon">{icon}</span>
    <div className="prf-info-text">
      <span className="prf-info-label">{label}</span>
      <span className="prf-info-value">{value}</span>
    </div>
  </div>
)

export default MemberProfile