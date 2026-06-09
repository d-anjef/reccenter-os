import { useState, useEffect }  from 'react'
import DashboardShell           from '../../../components/layout/DashboardShell'
import { useAuth }              from '../../../context/AuthContext'
import axiosInstance            from '../../../services/axiosInstance'
import toast                    from 'react-hot-toast'
import {
  CameraIcon, SaveIcon, UserIcon,
  PhoneIcon, MailIcon, CalendarIcon,
  ShieldIcon, QrIcon,
} from '../components/UserIcons'
import '../user.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  }) : '—'

// ─── Section wrapper ──────────────────────────────────────────────────────────

const FormSection = ({ title, desc, children, footer }) => (
  <div className="profile-section">
    <div className="profile-section-header">
      <div className="profile-section-title">{title}</div>
      {desc && <div className="profile-section-desc">{desc}</div>}
    </div>
    <div className="profile-section-body">
      {children}
    </div>
    {footer && (
      <div className="profile-form-footer">
        {footer}
      </div>
    )}
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const ProfilePage = () => {
  const { user, updateUser } = useAuth()

  const [form, setForm] = useState({
    name            : '',
    phone           : '',
    dateOfBirth     : '',
    emergencyContact: { name: '', phone: '' },
  })
  const [saving,    setSaving]    = useState(false)
  const [uploading, setUploading] = useState(false)

  // Populate form from user
  useEffect(() => {
    if (user) {
      setForm({
        name        : user.name        ?? '',
        phone       : user.phone       ?? '',
        dateOfBirth : user.dateOfBirth
          ? new Date(user.dateOfBirth).toISOString().split('T')[0]
          : '',
        emergencyContact: {
          name : user.emergencyContact?.name  ?? '',
          phone: user.emergencyContact?.phone ?? '',
        },
      })
    }
  }, [user])

  const set = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const setEmergency = (field, value) =>
    setForm((prev) => ({
      ...prev,
      emergencyContact: { ...prev.emergencyContact, [field]: value },
    }))

  // ── Submit ──
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await axiosInstance.patch('/users/me', form)
      updateUser(res.data?.data)
      toast.success('Profile updated')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  // ── Photo upload ──
  const handlePhoto = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be under 5MB')
      return
    }

    setUploading(true)
    const fd = new FormData()
    fd.append('photo', file)
    try {
      const res = await axiosInstance.post('/users/me/photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      updateUser({ profilePhoto: res.data?.data?.profilePhoto })
      toast.success('Photo updated')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <DashboardShell>
      <div className="u-root">
        <div className="u-page">

          {/* ── Header ── */}
          <div className="u-header">
            <div className="u-header-left">
              <span className="u-eyebrow">Account</span>
              <h1 className="u-title">My Profile</h1>
              <p className="u-subtitle">
                Manage your personal information and settings
              </p>
            </div>
          </div>

          {/* ── Layout ── */}
          <div className="profile-layout">

            {/* ── Sidebar ── */}
            <aside className="profile-sidebar">

              {/* Avatar */}
              <div className="profile-avatar-wrapper">
                <div className="profile-avatar">
                  {user?.profilePhoto
                    ? <img src={user.profilePhoto} alt={user?.name} />
                    : getInitials(user?.name)
                  }
                </div>
                <label className="profile-avatar-upload" title="Change photo">
                  <CameraIcon />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhoto}
                    disabled={uploading}
                  />
                </label>
              </div>

              {uploading && (
                <span className="profile-uploading">Uploading…</span>
              )}

              {/* Identity */}
              <div className="profile-display-name">{user?.name}</div>
              <span className="profile-role-pill">{user?.role}</span>
              <span className="profile-email-display">{user?.email}</span>

              <div className="profile-sidebar-divider" />

              {/* Member since */}
              {user?.memberSince && (
                <div className="profile-since">
                  Member since{' '}
                  <strong>{fmtDate(user.memberSince)}</strong>
                </div>
              )}

              {/* QR Code */}
              {user?.qrCodeUrl && (
                <>
                  <div className="profile-sidebar-divider" />
                  <div className="profile-qr-wrap">
                    <img src={user.qrCodeUrl} alt="Check-in QR" />
                    <div className="profile-qr-label">
                      <QrIcon />
                      Check-in QR Code
                    </div>
                  </div>
                </>
              )}

            </aside>

            {/* ── Form ── */}
            <form onSubmit={handleSubmit} className="profile-form-wrap">

              {/* Personal Info */}
              <FormSection
                title="Personal Information"
                desc="Your basic profile details"
                footer={
                  <button
                    type="submit"
                    className="u-btn u-btn-primary"
                    disabled={saving}
                  >
                    <SaveIcon />
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                }
              >
                <div className="u-form-grid">

                  <div className="u-field">
                    <label className="u-label">
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <UserIcon />
                        Full Name
                      </span>
                    </label>
                    <input
                      type="text"
                      className="u-input"
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="Your full name"
                    />
                  </div>

                  <div className="u-field">
                    <label className="u-label">
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <MailIcon />
                        Email Address
                      </span>
                      <span className="u-label-hint">Cannot change</span>
                    </label>
                    <input
                      type="email"
                      className="u-input"
                      value={user?.email ?? ''}
                      disabled
                    />
                  </div>

                  <div className="u-field">
                    <label className="u-label">
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <PhoneIcon />
                        Phone Number
                      </span>
                    </label>
                    <input
                      type="tel"
                      className="u-input"
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      placeholder="+977 98XXXXXXXX"
                    />
                  </div>

                  <div className="u-field">
                    <label className="u-label">
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <CalendarIcon />
                        Date of Birth
                      </span>
                    </label>
                    <input
                      type="date"
                      className="u-input"
                      value={form.dateOfBirth}
                      onChange={(e) => set('dateOfBirth', e.target.value)}
                    />
                  </div>

                </div>
              </FormSection>

              {/* Emergency Contact */}
              <FormSection
                title="Emergency Contact"
                desc="In case of emergency at the center"
              >
                <div className="u-form-grid">

                  <div className="u-field">
                    <label className="u-label">Contact Name</label>
                    <input
                      type="text"
                      className="u-input"
                      value={form.emergencyContact.name}
                      onChange={(e) => setEmergency('name', e.target.value)}
                      placeholder="e.g. Parent or spouse"
                    />
                  </div>

                  <div className="u-field">
                    <label className="u-label">Contact Phone</label>
                    <input
                      type="tel"
                      className="u-input"
                      value={form.emergencyContact.phone}
                      onChange={(e) => setEmergency('phone', e.target.value)}
                      placeholder="+977 98XXXXXXXX"
                    />
                  </div>

                </div>
              </FormSection>

              {/* Security Info (read-only) */}
              <FormSection
                title="Account Security"
                desc="Role and account status"
              >
                <div className="u-form-grid">

                  <div className="u-field">
                    <label className="u-label">
                      <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <ShieldIcon />
                        Role
                      </span>
                    </label>
                    <input
                      type="text"
                      className="u-input"
                      value={user?.role ?? '—'}
                      disabled
                      style={{ textTransform: 'capitalize' }}
                    />
                  </div>

                  <div className="u-field">
                    <label className="u-label">Username</label>
                    <input
                      type="text"
                      className="u-input"
                      value={user?.username ? `@${user.username}` : '—'}
                      disabled
                    />
                  </div>

                </div>
              </FormSection>

            </form>
          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default ProfilePage