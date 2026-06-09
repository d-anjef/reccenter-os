import { useState, useEffect } from 'react'
import axiosInstance from '../../../services/axiosInstance'
import { CloseIcon, AlertIcon } from '../components/ProfileIcons'

const EditProfileModal = ({ user, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    name            : user?.name             ?? '',
    phone           : user?.phone            ?? '',
    address         : user?.address          ?? '',
    emergencyContact: user?.emergencyContact ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error,  setError]  = useState('')

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await axiosInstance.patch('/auth/me', form)
      onSuccess?.()
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="prf-modal-overlay" onClick={onClose}>
      <div
        className="prf-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="prf-modal-handle" />

        {/* Header */}
        <div className="prf-modal-head">
          <h2>Edit Profile</h2>
          <button
            className="prf-modal-close"
            onClick={onClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="prf-modal-body">

            {/* Error */}
            {error && (
              <div className="prf-modal-error">
                {error}
              </div>
            )}

            {/* Full Name */}
            <div className="prf-modal-field">
              <label>Full Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Your full name"
                required
                autoFocus
              />
            </div>

            {/* Phone */}
            <div className="prf-modal-field">
              <label>Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => set('phone', e.target.value)}
                placeholder="+977 98XXXXXXXX"
              />
            </div>

            {/* Address */}
            <div className="prf-modal-field">
              <label>Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
                placeholder="Kathmandu, Nepal"
              />
            </div>

            {/* Emergency Contact */}
            <div className="prf-modal-field">
              <label>Emergency Contact</label>
              <input
                type="tel"
                value={form.emergencyContact}
                onChange={(e) => set('emergencyContact', e.target.value)}
                placeholder="+977 98XXXXXXXX"
              />
            </div>

            {/* Email locked notice */}
            <div className="prf-modal-info">
              <strong>
                <AlertIcon />
                Email cannot be changed
              </strong>
              <p>
                Contact support if you need to update your email address.
              </p>
            </div>

          </div>

          {/* Footer */}
          <div className="prf-modal-foot">
            <button
              type="button"
              className="prf-btn-ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="prf-btn-primary"
              disabled={saving}
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditProfileModal