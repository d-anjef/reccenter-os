import { useState } from 'react'
import axiosInstance from '../../../services/axiosInstance'

const EditProfileModal = ({ user, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    emergencyContact: user?.emergencyContact || '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await axiosInstance.patch('/auth/me', formData)
      onSuccess?.()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="prf-modal-overlay" onClick={onClose}>
      <div className="prf-modal" onClick={(e) => e.stopPropagation()}>
        <div className="prf-modal-head">
          <h2>Edit Profile</h2>
          <button className="prf-modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="prf-modal-body">
            {error && <div className="prf-modal-error">{error}</div>}

            <div className="prf-modal-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
            </div>

            <div className="prf-modal-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="977 98XXXXXXXX"
              />
            </div>

            <div className="prf-modal-field">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Kathmandu, Nepal"
              />
            </div>

            <div className="prf-modal-field">
              <label>Emergency Contact</label>
              <input
                type="tel"
                name="emergencyContact"
                value={formData.emergencyContact}
                onChange={handleChange}
                placeholder="977 98XXXXXXXX"
              />
            </div>

            <div className="prf-modal-info">
              <strong>📧 Email cannot be changed</strong>
              <p>Contact support if you need to update your email address.</p>
            </div>
          </div>

          <div className="prf-modal-foot">
            <button type="button" className="prf-btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="prf-btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProfileModal