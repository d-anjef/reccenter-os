import { useState, useEffect } from 'react'
import toast            from 'react-hot-toast'
import { useAuth }      from '../../../context/AuthContext'
import DashboardShell   from '../../../components/layout/DashboardShell'
import axiosInstance    from '../../../services/axiosInstance'
import { getTodayBookingsApi } from '../services/staff.api'
import {
  SaveIcon, MailIcon, PhoneIcon, UserCheckIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

const getInitials = (name) =>
  name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() ?? '?'

const StaffProfile = () => {
  const { user, refreshUser } = useAuth()

  const [form, setForm] = useState({
    name : '',
    phone: '',
  })
  const [saving, setSaving] = useState(false)
  const [stats,  setStats]  = useState({
    todayCheckins   : 0,
    todayBookings   : 0,
    pendingActions  : 0,
  })

  // Populate form
  useEffect(() => {
    if (user) {
      setForm({
        name : user.name  ?? '',
        phone: user.phone ?? '',
      })
    }
  }, [user])

  // Load stats
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    getTodayBookingsApi(today)
      .then((res) => {
        const bookings = res.data?.data?.bookings ?? []
        setStats({
          todayBookings : bookings.length,
          todayCheckins : bookings.filter((b) => b.checkInTime).length,
          pendingActions: bookings.filter((b) =>
            ['pending', 'pending_cash'].includes(b.status)
          ).length,
        })
      })
      .catch(() => {})
  }, [])

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await axiosInstance.patch('/users/me', form)
      toast.success('Profile updated')
      refreshUser?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">My Profile</h1>
              <p className="st-subtitle">
                Manage your account information
              </p>
            </div>
          </div>

          <div className="st-profile-wrap">

            {/* Hero Card */}
            <div className="st-profile-card">
              <div className="st-profile-hero">
                <div className="st-profile-avatar">
                  {getInitials(user?.name)}
                </div>
                <div className="st-profile-info">
                  <h2 className="st-profile-name">
                    {user?.name ?? 'Staff Member'}
                  </h2>
                  <div>
                    <span className="st-profile-role-pill">
                      {user?.role ?? 'Staff'}
                    </span>
                  </div>
                  <p className="st-profile-email">{user?.email}</p>
                </div>
              </div>

              {/* Today's Stats */}
              <div className="st-profile-stats">
                <div className="st-profile-stat">
                  <span className="st-profile-stat-label">Today's Bookings</span>
                  <span className="st-profile-stat-value">{stats.todayBookings}</span>
                </div>
                <div className="st-profile-stat">
                  <span className="st-profile-stat-label">Check-ins</span>
                  <span className="st-profile-stat-value">{stats.todayCheckins}</span>
                </div>
                <div className="st-profile-stat">
                  <span className="st-profile-stat-label">Pending Actions</span>
                  <span className="st-profile-stat-value">{stats.pendingActions}</span>
                </div>
              </div>
            </div>

            {/* Edit Form */}
            <form onSubmit={handleSubmit} className="st-profile-card">

              {/* Personal info */}
              <div className="st-profile-section">
                <h3 className="st-profile-section-title">Personal Information</h3>

                <div className="st-profile-grid-2">
                  <div className="st-profile-field">
                    <label className="st-profile-label">Full Name</label>
                    <input
                      type="text"
                      className="st-profile-input"
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div className="st-profile-field">
                    <label className="st-profile-label">Phone Number</label>
                    <input
                      type="tel"
                      className="st-profile-input"
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      placeholder="+977 98XXXXXXXX"
                    />
                  </div>
                </div>
              </div>

              {/* Account info (read-only) */}
              <div className="st-profile-section">
                <h3 className="st-profile-section-title">Account Details</h3>

                <div className="st-profile-grid-2">
                  <div className="st-profile-field">
                    <label className="st-profile-label">Email</label>
                    <input
                      type="email"
                      className="st-profile-input"
                      value={user?.email ?? ''}
                      disabled
                    />
                  </div>

                  <div className="st-profile-field">
                    <label className="st-profile-label">Role</label>
                    <input
                      type="text"
                      className="st-profile-input"
                      value={user?.role ?? 'Staff'}
                      disabled
                      style={{ textTransform: 'capitalize' }}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="st-profile-actions">
                <button
                  type="submit"
                  className="st-btn st-btn-success"
                  disabled={saving}
                  style={{ minWidth: 140 }}
                >
                  <SaveIcon />
                  {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>

          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default StaffProfile