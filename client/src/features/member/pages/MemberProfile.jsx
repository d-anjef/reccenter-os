import { useState, useEffect, useRef, useCallback } from 'react'
import { Link }            from 'react-router-dom'
import { QRCodeSVG }       from 'qrcode.react'
import toast               from 'react-hot-toast'
import { useAuth }         from '../../../context/AuthContext'
import DashboardShell      from '../../../components/layout/DashboardShell'
import axiosInstance       from '../../../services/axiosInstance'
import EditProfileModal    from '../components/EditProfileModal'
import PushNotificationCard from '../../../components/PushNotificationCard'
import {
  EditIcon, ExpandIcon, DownloadIcon, CloseIcon,
  MailIcon, PhoneIcon, BadgeIcon, StatusIcon,
  TagIcon, ListIcon, AlertIcon,
  getFacilityIcon,
} from '../components/ProfileIcons'
import './MemberProfile.css'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const fmtTime = (d) =>
  d ? new Date(d).toLocaleTimeString('en-GB', {
    hour: '2-digit', minute: '2-digit',
  }) : '—'

const getInitials = (name) =>
  name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() ?? 'M'

const InfoRow = ({ Icon, label, value }) => (
  <div className="prf-info-row">
    <div className="prf-info-icon">
      <Icon />
    </div>
    <div className="prf-info-text">
      <span className="prf-info-label">{label}</span>
      <span className="prf-info-value">{value}</span>
    </div>
  </div>
)

const MembershipSkeletons = () => (
  <div className="prf-skeleton-grid">
    {[0,1].map((i) => (
      <div
        key={i}
        className="prf-skel-card"
        style={{ animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)

const AttendanceSkeletons = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    {[0,1,2].map((i) => (
      <div
        key={i}
        className="prf-skel-row"
        style={{ animationDelay: `${i * 60}ms` }}
      />
    ))}
  </div>
)

const NotificationPreferences = ({ user, onUpdate }) => {
  const [emailEnabled, setEmailEnabled] = useState(user?.notificationPrefs?.email ?? true)
  const [saving, setSaving]             = useState(false)

  const handleToggle = async () => {
    setSaving(true)
    try {
      await axiosInstance.patch('/users/me', {
        notificationPrefs: {
          ...(user?.notificationPrefs ?? {}),
          email: !emailEnabled,
        },
      })
      setEmailEnabled(!emailEnabled)
      toast.success(emailEnabled ? 'Email reminders disabled' : 'Email reminders enabled')
      onUpdate?.()
    } catch {
      toast.error('Could not update preferences')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{
      padding     : 20,
      background  : '#fff',
      border      : '1px solid #e8e8e8',
      borderRadius: 12,
    }}>
      <h3 style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 700 }}>
        Email Reminders
      </h3>
      <p style={{ margin: '0 0 16px', fontSize: 13, color: '#737373' }}>
        Day before, 4 hours, and 30 minutes before each booking
      </p>

      <label style={{
        display       : 'flex',
        alignItems    : 'center',
        justifyContent: 'space-between',
        padding       : 12,
        background    : '#fafafa',
        borderRadius  : 10,
        cursor        : 'pointer',
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Send email reminders</div>
          <div style={{ fontSize: 12, color: '#737373', marginTop: 2 }}>
            {emailEnabled ? 'You will receive booking reminders' : 'You will NOT receive reminders'}
          </div>
        </div>
        <input
          type="checkbox"
          checked={emailEnabled}
          onChange={handleToggle}
          disabled={saving}
          style={{ width: 20, height: 20, accentColor: '#0a0a0a', cursor: 'pointer' }}
        />
      </label>
    </div>
  )
}

const MemberProfile = () => {
  const { user, refreshUser } = useAuth()
  const qrRef                 = useRef(null)

  const [memberships,   setMemberships]   = useState([])
  const [attendance,    setAttendance]    = useState([])
  const [loading,       setLoading]       = useState(true)
  const [showEdit,      setShowEdit]      = useState(false)
  const [qrFullscreen,  setQrFullscreen]  = useState(false)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const [memRes, attRes] = await Promise.allSettled([
        axiosInstance.get('/memberships/me').catch(() => ({})),
        axiosInstance.get('/attendance', { params: { limit: 30 } }),
      ])

      if (memRes.status === 'fulfilled') {
        const d = memRes.value.data?.data
        setMemberships(
          Array.isArray(d?.memberships) ? d.memberships :
          Array.isArray(d)             ? d              : []
        )
      }

      if (attRes.status === 'fulfilled') {
        const d = attRes.value.data?.data
        setAttendance(
          Array.isArray(d?.attendance) ? d.attendance : []
        )
      }
    } catch (err) {
      console.error('[Profile]', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  useEffect(() => {
    if (!qrFullscreen) return
    const onKey = (e) => { if (e.key === 'Escape') setQrFullscreen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [qrFullscreen])

  const handleDownloadQR = () => {
    const svg = qrRef.current?.querySelector('svg')
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas  = document.createElement('canvas')
    const ctx     = canvas.getContext('2d')
    const img     = new Image()

    img.onload = () => {
      canvas.width  = 512
      canvas.height = 512
      ctx.fillStyle = 'white'
      ctx.fillRect(0, 0, 512, 512)
      ctx.drawImage(img, 0, 0, 512, 512)

      const link      = document.createElement('a')
      link.download   = `${user?.name?.replace(/\s+/g, '-') ?? 'member'}-qr.png`
      link.href       = canvas.toDataURL('image/png')
      link.click()
    }

    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  const qrValue = user?._id && user?.centerId
    ? JSON.stringify({
        userId  : user._id,
        centerId: user.centerId,
        type    : 'member_checkin',
      })
    : ''

  const initials           = getInitials(user?.name)
  const memberSince        = fmtDate(user?.createdAt)
  const activeMemberships  = memberships.filter(
    (m) => m.status === 'active' ||
           (m.expiryDate && new Date(m.expiryDate) > new Date())
  )

  return (
    <DashboardShell>
      <div className="profile-page">

        <div className="prf-header">
          <div>
            <h1 className="prf-title">My Profile</h1>
            <p className="prf-subtitle">
              Manage your account and check-in QR code
            </p>
          </div>
          <button
            className="prf-edit-btn"
            onClick={() => setShowEdit(true)}
          >
            <EditIcon />
            Edit Profile
          </button>
        </div>

        <div className="prf-grid">

          <div className="prf-card">
            <div className="prf-card-head">
              <span className="prf-accent" />
              <h2>Personal Information</h2>
            </div>
            <div className="prf-card-body">

              <div className="prf-avatar-row">
                <div className="prf-avatar">{initials}</div>
                <div>
                  <h3 className="prf-name">{user?.name ?? 'Member'}</h3>
                  <p className="prf-since">Member since {memberSince}</p>
                </div>
              </div>

              <div className="prf-info-list">
                <InfoRow
                  Icon={MailIcon}
                  label="Email"
                  value={user?.email ?? '—'}
                />
                <InfoRow
                  Icon={PhoneIcon}
                  label="Phone"
                  value={user?.phone ?? 'Not provided'}
                />
                <InfoRow
                  Icon={BadgeIcon}
                  label="Member ID"
                  value={
                    <code className="prf-code">
                      {user?._id?.slice(-8).toUpperCase() ?? '—'}
                    </code>
                  }
                />
                <InfoRow
                  Icon={StatusIcon}
                  label="Account Status"
                  value={
                    <span className={`prf-pill ${user?.approvalStatus === 'approved' ? 'on' : 'off'}`}>
                      {user?.approvalStatus === 'approved' ? 'Active' : user?.approvalStatus ?? 'Pending'}
                    </span>
                  }
                />
              </div>
            </div>
          </div>

          <div className="prf-qr-card">
            <div className="prf-qr-head">
              <div>
                <h2>Check-in QR Code</h2>
                <p>Show this at the counter</p>
              </div>
              <button
                className="prf-qr-expand"
                onClick={() => setQrFullscreen(true)}
                title="Fullscreen"
              >
                <ExpandIcon />
              </button>
            </div>

            <div className="prf-qr-box" ref={qrRef}>
              {qrValue ? (
                <QRCodeSVG
                  value={qrValue}
                  size={200}
                  level="H"
                  includeMargin={false}
                  fgColor="#0a0a0a"
                />
              ) : (
                <div className="prf-qr-skeleton" />
              )}
            </div>

            <div className="prf-qr-id">
              <span>ID:</span>
              <code>{user?._id?.slice(-12).toUpperCase() ?? '—'}</code>
            </div>

            <button
              className="prf-qr-download"
              onClick={handleDownloadQR}
            >
              <DownloadIcon />
              Download QR
            </button>
          </div>

        </div>

        {/* ── Notifications Section ── */}
        <section className="prf-section">
          <div className="prf-section-head">
            <h2 className="prf-section-title">Notifications</h2>
            <span className="prf-section-meta">
              Manage how we keep you updated
            </span>
          </div>

          <div style={{
            display              : 'grid',
            gridTemplateColumns  : 'repeat(auto-fit, minmax(320px, 1fr))',
            gap                  : 16,
          }}>
            <PushNotificationCard />
            <NotificationPreferences
              user={user}
              onUpdate={refreshUser}
            />
          </div>
        </section>

        <section className="prf-section">
          <div className="prf-section-head">
            <h2 className="prf-section-title">Active Memberships</h2>
            {activeMemberships.length === 0 && !loading && (
              <Link to="/member/plans" className="prf-section-link">
                Browse plans →
              </Link>
            )}
          </div>

          {loading ? (
            <MembershipSkeletons />
          ) : activeMemberships.length > 0 ? (
            <div className="prf-membership-grid">
              {activeMemberships.map((m, i) => {
                const Icon         = getFacilityIcon(m.facilityType)
                const expiryDate   = new Date(m.expiryDate)
                const daysLeft     = Math.ceil(
                  (expiryDate - new Date()) / (1000 * 60 * 60 * 24)
                )
                const isExpiring   = daysLeft <= 7

                return (
                  <div
                    key={m._id ?? i}
                    className={`prf-membership${isExpiring ? ' expiring' : ''}`}
                  >
                    <div className="prf-membership-head">
                      <div className="prf-membership-icon">
                        <Icon />
                      </div>
                      <div>
                        <h3>
                          {m.facilityName
                            ?? m.facilityType?.charAt(0).toUpperCase() + m.facilityType?.slice(1)
                            ?? 'Membership'
                          }
                        </h3>
                        <span className="prf-membership-type">
                          {m.type ?? 'Monthly'}
                        </span>
                      </div>
                    </div>

                    <div className="prf-membership-body">
                      <div className="prf-membership-row">
                        <span>Started</span>
                        <strong>{fmtDate(m.startDate)}</strong>
                      </div>
                      <div className="prf-membership-row">
                        <span>Expires</span>
                        <strong>{fmtDate(m.expiryDate)}</strong>
                      </div>
                      <div className={`prf-membership-days${isExpiring ? ' warn' : ''}`}>
                        {daysLeft > 0
                          ? `${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining`
                          : 'Expired'
                        }
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="prf-empty">
              <div className="prf-empty-icon"><TagIcon /></div>
              <h3>No active memberships</h3>
              <p>Get a membership to unlock unlimited facility access</p>
              <Link to="/member/plans" className="prf-edit-btn" style={{ marginTop: 8 }}>
                View Plans
              </Link>
            </div>
          )}
        </section>

        <section className="prf-section">
          <div className="prf-section-head">
            <h2 className="prf-section-title">Recent Attendance</h2>
            <span className="prf-section-meta">
              {attendance.length} visit{attendance.length !== 1 ? 's' : ''}
            </span>
          </div>

          {loading ? (
            <AttendanceSkeletons />
          ) : attendance.length > 0 ? (
            <div className="prf-attendance-wrap">
              <div style={{ overflowX: 'auto' }}>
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
                    {attendance.map((a, i) => {
                      const Icon = getFacilityIcon(a.facilityId?.type ?? a.facilityType)
                      return (
                        <tr key={a._id ?? i}>
                          <td className="prf-att-date">
                            {fmtDate(a.date ?? a.checkInTime)}
                          </td>
                          <td>
                            <div className="prf-att-facility">
                              <div className="prf-att-icon">
                                <Icon />
                              </div>
                              {a.facilityId?.name ?? a.facilityName ?? 'Facility'}
                            </div>
                          </td>
                          <td>
                            <span className="prf-att-time">
                              {fmtTime(a.checkInTime)}
                            </span>
                          </td>
                          <td>
                            <span className="prf-att-time">
                              {a.checkOutTime ? fmtTime(a.checkOutTime) : '—'}
                            </span>
                          </td>
                          <td>
                            <span className="prf-att-time">
                              {a.duration ? `${a.duration}m` : '—'}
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
            <div className="prf-empty">
              <div className="prf-empty-icon"><ListIcon /></div>
              <h3>No attendance history</h3>
              <p>Your check-in visits will appear here</p>
            </div>
          )}
        </section>

      </div>

      {showEdit && (
        <EditProfileModal
          user={user}
          onClose={() => setShowEdit(false)}
          onSuccess={() => {
            setShowEdit(false)
            refreshUser?.()
          }}
        />
      )}

      {qrFullscreen && (
        <div
          className="prf-qr-fullscreen"
          onClick={() => setQrFullscreen(false)}
        >
          <div
            className="prf-qr-fullscreen-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="prf-qr-fullscreen-close"
              onClick={() => setQrFullscreen(false)}
            >
              <CloseIcon />
            </button>

            <h2>{user?.name ?? 'Member'}</h2>
            <p className="prf-qr-fullscreen-sub">Show this to the staff</p>

            <div className="prf-qr-fullscreen-box">
              <QRCodeSVG
                value={qrValue || 'no-id'}
                size={280}
                level="H"
                fgColor="#0a0a0a"
              />
            </div>

            <div className="prf-qr-id">
              <span>ID:</span>
              <code>{user?._id?.slice(-12).toUpperCase() ?? '—'}</code>
            </div>
          </div>
        </div>
      )}

    </DashboardShell>
  )
}

export default MemberProfile