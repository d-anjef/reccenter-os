import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import { useAuth }             from '../../../context/AuthContext'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../user.styles.css'

const ProfilePage = () => {
  const { user, updateUser }    = useAuth()
  const [formData, setFormData] = useState({
    name       : '',
    phone      : '',
    dateOfBirth: '',
    emergencyContact: { name: '', phone: '' },
  })
  const [isLoading, setIsLoading]     = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    if (user) {
      setFormData({
        name       : user.name ?? '',
        phone      : user.phone ?? '',
        dateOfBirth: user.dateOfBirth
          ? new Date(user.dateOfBirth).toISOString().split('T')[0]
          : '',
        emergencyContact: {
          name : user.emergencyContact?.name  ?? '',
          phone: user.emergencyContact?.phone ?? '',
        },
      })
    }
  }, [user])

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleEmergencyChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      emergencyContact: { ...prev.emergencyContact, [field]: value },
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await axiosInstance.patch('/users/me', formData)
      updateUser(response.data?.data)
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Update failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const data = new FormData()
    data.append('photo', file)

    try {
      const response = await axiosInstance.post('/users/me/photo', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      updateUser({ profilePhoto: response.data?.data?.profilePhoto })
      toast.success('Photo updated')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">My Profile</h1>
      </div>

      <div className="profile-layout">
        {/* ── Sidebar ────────────────────────────────────────────────────────── */}
        <div className="profile-sidebar">
          <div className="profile-avatar-wrapper">
            <div className="profile-avatar">
              {user?.profilePhoto ? (
                <img src={user.profilePhoto} alt={user.name} />
              ) : (
                getInitials(user?.name)
              )}
            </div>
            <label className="profile-avatar-upload" title="Upload photo">
              📷
              <input type="file" accept="image/*" onChange={handlePhotoUpload} />
            </label>
          </div>

          {isUploading && (
            <p className="text-xs text-muted mb-4">Uploading...</p>
          )}

          <div className="profile-name">{user?.name}</div>
          <div className="profile-role">{user?.role}</div>
          <div className="profile-email">{user?.email}</div>

          {user?.memberSince && (
            <div className="profile-member-since">
              Member since {formatDate(user.memberSince)}
            </div>
          )}

          {user?.qrCodeUrl && (
            <div className="profile-qr">
              <img src={user.qrCodeUrl} alt="QR Code" />
              <div className="profile-qr-label">Your check-in QR code</div>
            </div>
          )}
        </div>

        {/* ── Form ───────────────────────────────────────────────────────────── */}
        <div>
          <form onSubmit={handleSubmit}>
            <div className="profile-form-section">
              <div className="profile-form-title">Personal Information</div>
              <div className="profile-form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+977 98XXXXXXXX"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange('dateOfBirth', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    value={user?.email ?? ''}
                    disabled
                    style={{ opacity: 0.5 }}
                  />
                </div>
              </div>
            </div>

            <div className="profile-form-section">
              <div className="profile-form-title">Emergency Contact</div>
              <div className="profile-form-grid">
                <div className="form-group">
                  <label className="form-label">Contact Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.emergencyContact.name}
                    onChange={(e) => handleEmergencyChange('name', e.target.value)}
                    placeholder="e.g. Parent Name"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={formData.emergencyContact.phone}
                    onChange={(e) => handleEmergencyChange('phone', e.target.value)}
                    placeholder="+977 98XXXXXXXX"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </DashboardShell>
  )
}

export default ProfilePage