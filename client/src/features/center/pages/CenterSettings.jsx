import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import { useTenant }           from '../../../context/TenantContext'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../center.styles.css'

const FACILITIES = [
  { id: 'futsal',   icon: '⚽', name: 'Futsal'   },
  { id: 'gym',      icon: '🏋️', name: 'Gym'      },
  { id: 'swimming', icon: '🏊', name: 'Swimming' },
  { id: 'cardio',   icon: '🏃', name: 'Cardio'   },
  { id: 'zumba',    icon: '💃', name: 'Zumba'    },
]

const CenterSettings = () => {
  const { center, setCenter } = useTenant()

  const [formData, setFormData] = useState({
    name   : '',
    email  : '',
    phone  : '',
    address: '',
    city   : '',
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (center) {
      setFormData({
        name   : center.name    ?? '',
        email  : center.email   ?? '',
        phone  : center.phone   ?? '',
        address: center.address ?? '',
        city   : center.city    ?? '',
      })
    }
  }, [center])

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await axiosInstance.patch('/centers/current', formData)
      setCenter(response.data?.data)
      toast.success('Center settings updated')
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Update failed')
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleFacility = async (facilityType) => {
    try {
      const response = await axiosInstance.patch('/centers/current/facilities/' + facilityType)
      const result   = response.data?.data

      setCenter((prev) => ({
        ...prev,
        enabledFacilities: result.enabledFacilities,
      }))

      toast.success(result.facilityType + ' ' + (result.isEnabled ? 'enabled' : 'disabled'))
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Toggle failed')
    }
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Center Settings</h1>
      </div>

      <div className="settings-layout">

        {/* Basic Info */}
        <form onSubmit={handleSave}>
          <div className="settings-section">
            <div className="settings-section-title">Basic Information</div>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">Center Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  className="form-input"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Address</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary mt-4"
              disabled={isLoading}
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Facility Toggles */}
        <div className="settings-section">
          <div className="settings-section-title">Enabled Facilities</div>
          <div className="facility-toggle-list">
            {FACILITIES.map((f) => {
              const isEnabled = center?.enabledFacilities?.includes(f.id)
              return (
                <div key={f.id} className="facility-toggle-item">
                  <div className="facility-toggle-info">
                    <span className="facility-toggle-icon">{f.icon}</span>
                    <span className="facility-toggle-name">{f.name}</span>
                  </div>
                  <div
                    className={'toggle-switch' + (isEnabled ? ' active' : '')}
                    onClick={() => handleToggleFacility(f.id)}
                  />
                </div>
              )
            })}
          </div>
        </div>

        {/* Subscription Info */}
        <div className="settings-section">
          <div className="settings-section-title">Subscription</div>
          <div className="settings-grid">
            <div className="form-group">
              <label className="form-label">Plan</label>
              <div style={{
                fontSize: '16px', fontWeight: 700,
                color: 'var(--color-text)', textTransform: 'capitalize',
              }}>
                {center?.subscriptionPlan ?? 'Basic'}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <span className={'badge ' + (
                center?.subscriptionStatus === 'active' ? 'badge-success' :
                center?.subscriptionStatus === 'grace'  ? 'badge-warning' : 'badge-danger'
              )}>
                {center?.subscriptionStatus ?? 'unknown'}
              </span>
            </div>
            <div className="form-group">
              <label className="form-label">Slug / Subdomain</label>
              <div className="text-sm" style={{ color: 'var(--color-primary-light)' }}>
                {center?.slug ?? '—'}.peakrec.com
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Custom Domain</label>
              <div className="text-sm" style={{ color: 'var(--color-text)' }}>
                {center?.customDomain
                  ? (center.customDomainVerified ? '✅ ' : '⏳ ') + center.customDomain
                  : 'Not configured'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}

export default CenterSettings