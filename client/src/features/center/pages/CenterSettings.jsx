import { useState, useEffect } from 'react'
import DashboardShell           from '../../../components/layout/DashboardShell'
import toast                    from 'react-hot-toast'
import {
  getCurrentCenterApi,
  updateCenterApi,
  updateBrandingApi,
  uploadLogoApi,
  updateOperatingHoursApi,
  addHolidayApi,
  removeHolidayApi,
  toggleFacilityApi,
  verifyDomainApi,
} from '../services/center.api'
import '../center.styles.css'
import LandingTab from '../components/Landing/LandingTab'

const FACILITIES = [
  { id: 'futsal',   icon: '⚽', name: 'Futsal'   },
  { id: 'gym',      icon: '🏋️', name: 'Gym'      },
  { id: 'swimming', icon: '🏊', name: 'Swimming' },
  { id: 'cardio',   icon: '🏃', name: 'Cardio'   },
  { id: 'zumba',    icon: '💃', name: 'Zumba'    },
]

const DAYS = [
  { key: 'MON', label: 'Monday'    },
  { key: 'TUE', label: 'Tuesday'   },
  { key: 'WED', label: 'Wednesday' },
  { key: 'THU', label: 'Thursday'  },
  { key: 'FRI', label: 'Friday'    },
  { key: 'SAT', label: 'Saturday'  },
  { key: 'SUN', label: 'Sunday'    },
]

const TABS = [
  { id: 'basic',     label: 'Basic Info',    icon: '🏢' },
  { id: 'branding',  label: 'Branding',      icon: '🎨' },
  { id: 'landing',   label: 'Landing Page',  icon: '✨' },
  { id: 'hours',     label: 'Hours',         icon: '🕐' },
  { id: 'facilities',label: 'Facilities',    icon: '🏟️' },
  { id: 'refund',    label: 'Refund Policy', icon: '💸' },
  { id: 'domain',    label: 'Domain',        icon: '🌐' },
]
const CenterSettings = () => {
  const [activeTab, setActiveTab] = useState('basic')
  const [center, setCenter]       = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [saving, setSaving]       = useState(false)

  const fetchCenter = async () => {
    try {
      const res = await getCurrentCenterApi()
      setCenter(res.data?.data)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load center')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchCenter() }, [])

  if (isLoading) {
    return (
      <DashboardShell>
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Center Settings</h1>
        <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
          {center?.subscriptionPlan ?? 'Basic'} Plan
        </span>
      </div>

      {/* Tab Navigation */}
      <div className="settings-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={'settings-tab' + (activeTab === tab.id ? ' active' : '')}
            onClick={() => setActiveTab(tab.id)}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="settings-tab-content">
  {activeTab === 'basic'      && <BasicInfoTab    center={center} onUpdate={fetchCenter} />}
  {activeTab === 'branding'   && <BrandingTab     center={center} onUpdate={fetchCenter} />}
  {activeTab === 'landing'    && <LandingTab />}
  {activeTab === 'hours'      && <HoursTab        center={center} onUpdate={fetchCenter} />}
  {activeTab === 'facilities' && <FacilitiesTab   center={center} onUpdate={fetchCenter} />}
  {activeTab === 'refund'     && <RefundTab       center={center} onUpdate={fetchCenter} />}
  {activeTab === 'domain'     && <DomainTab       center={center} onUpdate={fetchCenter} />}
</div>
    </DashboardShell>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// BASIC INFO TAB
// ═══════════════════════════════════════════════════════════════════════════
const BasicInfoTab = ({ center, onUpdate }) => {
  const [form, setForm]   = useState({
    name   : center?.name    ?? '',
    email  : center?.email   ?? '',
    phone  : center?.phone   ?? '',
    address: center?.address ?? '',
    city   : center?.city    ?? '',
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateCenterApi(form)
      toast.success('Center info updated')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="settings-card">
      <h3 className="settings-card-title">Basic Information</h3>

      <div className="settings-grid">
        <div className="form-group">
          <label className="form-label">Center Name</label>
          <input
            type="text"
            className="form-input"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Phone</label>
          <input
            type="tel"
            className="form-input"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div className="form-group">
          <label className="form-label">City</label>
          <input
            type="text"
            className="form-input"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>

        <div className="form-group" style={{ gridColumn: 'span 2' }}>
          <label className="form-label">Address</label>
          <input
            type="text"
            className="form-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>
      </div>

      <button type="submit" className="btn btn-primary mt-4" disabled={saving}>
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// BRANDING TAB
// ═══════════════════════════════════════════════════════════════════════════
const BrandingTab = ({ center, onUpdate }) => {
  const [form, setForm] = useState({
    primaryColor: center?.branding?.primaryColor ?? '#0f766e',
    tagline     : center?.branding?.tagline      ?? '',
    ga4Id       : center?.branding?.ga4Id        ?? '',
    metaPixelId : center?.branding?.metaPixelId  ?? '',
  })
  const [saving, setSaving]     = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateBrandingApi(form)
      toast.success('Branding updated')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('logo', file)
      await uploadLogoApi(formData)
      toast.success('Logo uploaded')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="settings-card">
      <h3 className="settings-card-title">Branding & White-Label</h3>

      {/* Logo Upload */}
      <div className="form-group">
        <label className="form-label">Logo</label>
        <div className="branding-logo-row">
          <div className="branding-logo-preview">
            {center?.branding?.logo
              ? <img src={center.branding.logo} alt="Logo" />
              : <span style={{ color: 'var(--color-text-faint)' }}>No logo</span>}
          </div>
          <div>
            <label className="btn btn-ghost btn-sm" style={{ cursor: 'pointer' }}>
              {uploading ? 'Uploading...' : '📁 Upload Logo'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
                disabled={uploading}
              />
            </label>
            <p className="text-xs text-muted mt-2">
              Recommended: 200×60px, PNG/SVG with transparent background
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Primary Color */}
        <div className="form-group">
          <label className="form-label">Primary Color</label>
          <div className="color-picker-row">
            <input
              type="color"
              className="color-picker-input"
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
            />
            <input
              type="text"
              className="form-input"
              value={form.primaryColor}
              onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
              style={{ flex: 1 }}
            />
          </div>
        </div>

        {/* Tagline */}
        <div className="form-group">
          <label className="form-label">Tagline</label>
          <input
            type="text"
            className="form-input"
            placeholder="Nepal's premier fitness destination"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            maxLength={120}
          />
        </div>

        <h4 style={{ marginTop: '24px', marginBottom: '8px', color: 'var(--color-text)' }}>
          Analytics Tracking
        </h4>

        <div className="settings-grid">
          <div className="form-group">
            <label className="form-label">
              Google Analytics 4 ID
              <span className="form-label-hint">G-XXXXXXXXXX</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="G-XXXXXXXXXX"
              value={form.ga4Id}
              onChange={(e) => setForm({ ...form, ga4Id: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Meta Pixel ID
              <span className="form-label-hint">Facebook Pixel</span>
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="1234567890"
              value={form.metaPixelId}
              onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary mt-4" disabled={saving}>
          {saving ? 'Saving...' : 'Save Branding'}
        </button>
      </form>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// HOURS TAB
// ═══════════════════════════════════════════════════════════════════════════
const HoursTab = ({ center, onUpdate }) => {
  const [hours, setHours] = useState(() => {
    const def     = center?.operatingHours?.default       ?? { open: '06:00', close: '22:00' }
    const weekly  = center?.operatingHours?.weeklySchedule ?? {}

    return {
      default: { open: def.open ?? '06:00', close: def.close ?? '22:00' },
      weekly : DAYS.reduce((acc, d) => {
        acc[d.key] = {
          open : weekly[d.key]?.open  ?? '',
          close: weekly[d.key]?.close ?? '',
        }
        return acc
      }, {}),
    }
  })

  const [holidays, setHolidays] = useState(
    center?.operatingHours?.overrides ?? []
  )
  const [newHoliday, setNewHoliday] = useState({ date: '', closed: true, reason: '' })
  const [saving, setSaving]         = useState(false)

  const handleSaveHours = async () => {
    setSaving(true)
    try {
      await updateOperatingHoursApi({
        default       : hours.default,
        weeklySchedule: hours.weekly,
        overrides     : holidays,
      })
      toast.success('Operating hours updated')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handleAddHoliday = async () => {
    if (!newHoliday.date) {
      toast.error('Date is required')
      return
    }

    try {
      await addHolidayApi(newHoliday)
      setHolidays([...holidays, newHoliday])
      setNewHoliday({ date: '', closed: true, reason: '' })
      toast.success('Holiday added')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to add')
    }
  }

  const handleRemoveHoliday = async (date) => {
    try {
      await removeHolidayApi(date)
      setHolidays(holidays.filter((h) => h.date !== date))
      toast.success('Holiday removed')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to remove')
    }
  }

  return (
    <div>
      {/* Default Hours */}
      <div className="settings-card">
        <h3 className="settings-card-title">Default Hours</h3>

        <div className="settings-grid">
          <div className="form-group">
            <label className="form-label">Open</label>
            <input
              type="time"
              className="form-input"
              value={hours.default.open}
              onChange={(e) => setHours({
                ...hours,
                default: { ...hours.default, open: e.target.value },
              })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Close</label>
            <input
              type="time"
              className="form-input"
              value={hours.default.close}
              onChange={(e) => setHours({
                ...hours,
                default: { ...hours.default, close: e.target.value },
              })}
            />
          </div>
        </div>
      </div>

      {/* Weekly Override */}
      <div className="settings-card mt-4">
        <h3 className="settings-card-title">Weekly Schedule</h3>
        <p className="text-sm text-muted mb-4">
          Leave empty to use default hours. Set specific times to override.
        </p>

        <div className="weekly-hours-list">
          {DAYS.map((day) => (
            <div key={day.key} className="weekly-hours-row">
              <span className="weekly-hours-day">{day.label}</span>
              <input
                type="time"
                className="form-input"
                value={hours.weekly[day.key].open}
                onChange={(e) => setHours({
                  ...hours,
                  weekly: {
                    ...hours.weekly,
                    [day.key]: { ...hours.weekly[day.key], open: e.target.value },
                  },
                })}
              />
              <span style={{ color: 'var(--color-text-faint)' }}>to</span>
              <input
                type="time"
                className="form-input"
                value={hours.weekly[day.key].close}
                onChange={(e) => setHours({
                  ...hours,
                  weekly: {
                    ...hours.weekly,
                    [day.key]: { ...hours.weekly[day.key], close: e.target.value },
                  },
                })}
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary mt-4"
        onClick={handleSaveHours}
        disabled={saving}
      >
        {saving ? 'Saving...' : 'Save Hours'}
      </button>

      {/* Holiday Overrides */}
      <div className="settings-card mt-6">
        <h3 className="settings-card-title">Holidays & Special Days</h3>

        <div className="holiday-add-row">
          <input
            type="date"
            className="form-input"
            value={newHoliday.date}
            onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Reason (e.g. Dashain)"
            value={newHoliday.reason}
            onChange={(e) => setNewHoliday({ ...newHoliday, reason: e.target.value })}
          />
          <label className="flex items-center" style={{ gap: '6px' }}>
            <input
              type="checkbox"
              checked={newHoliday.closed}
              onChange={(e) => setNewHoliday({ ...newHoliday, closed: e.target.checked })}
            />
            <span className="text-sm">Closed all day</span>
          </label>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleAddHoliday}>
            + Add
          </button>
        </div>

        {holidays.length > 0 && (
          <div className="holiday-list mt-4">
            {holidays.map((h) => (
              <div key={h.date} className="holiday-item">
                <div>
                  <strong>{h.date}</strong>
                  {h.reason && <span className="text-muted text-sm"> — {h.reason}</span>}
                  {h.closed && <span className="badge badge-danger ml-2">Closed</span>}
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleRemoveHoliday(h.date)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// FACILITIES TAB
// ═══════════════════════════════════════════════════════════════════════════
const FacilitiesTab = ({ center, onUpdate }) => {
  const [enabled, setEnabled] = useState(center?.enabledFacilities ?? [])

  const handleToggle = async (facilityId) => {
    const isCurrentlyEnabled = enabled.includes(facilityId)
    const shouldEnable       = !isCurrentlyEnabled

    try {
      const res = await toggleFacilityApi(facilityId, shouldEnable)
      const updatedFacilities = res.data?.data?.enabledFacilities ?? []
      setEnabled(updatedFacilities)
      toast.success(facilityId + (shouldEnable ? ' enabled' : ' disabled'))
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Toggle failed')
    }
  }

  return (
    <div className="settings-card">
      <h3 className="settings-card-title">Enabled Facilities</h3>
      <p className="text-sm text-muted mb-4">
        Toggle which facilities your center offers. Disabled facilities won't appear to members.
      </p>

      <div className="facility-toggle-list">
        {FACILITIES.map((f) => {
          const isEnabled = enabled.includes(f.id)
          return (
            <div key={f.id} className="facility-toggle-item">
              <div className="facility-toggle-info">
                <span className="facility-toggle-icon">{f.icon}</span>
                <div>
                  <div className="facility-toggle-name">{f.name}</div>
                  <div className="text-xs text-muted">
                    {isEnabled ? 'Visible to members' : 'Hidden from members'}
                  </div>
                </div>
              </div>
              <div
                className={'toggle-switch' + (isEnabled ? ' active' : '')}
                onClick={() => handleToggle(f.id)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// REFUND TAB
// ═══════════════════════════════════════════════════════════════════════════
const RefundTab = ({ center, onUpdate }) => {
  const [policy, setPolicy] = useState({
    fullRefundHoursBefore   : center?.refundPolicy?.fullRefundHoursBefore    ?? 24,
    partialRefundHoursBefore: center?.refundPolicy?.partialRefundHoursBefore ?? 2,
    partialRefundPercent    : center?.refundPolicy?.partialRefundPercent     ?? 50,
    noRefundAfterStart      : center?.refundPolicy?.noRefundAfterStart       ?? true,
  })
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateCenterApi({ refundPolicy: policy })
      toast.success('Refund policy updated')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="settings-card">
      <h3 className="settings-card-title">Refund Policy</h3>
      <p className="text-sm text-muted mb-4">
        Configure how refunds are calculated for cancelled bookings.
      </p>

      <div className="form-group">
        <label className="form-label">
          Full Refund If Cancelled
          <span className="form-label-hint">Hours before slot starts</span>
        </label>
        <input
          type="number"
          className="form-input"
          min="0"
          max="168"
          value={policy.fullRefundHoursBefore}
          onChange={(e) => setPolicy({ ...policy, fullRefundHoursBefore: Number(e.target.value) })}
        />
        <p className="text-xs text-muted mt-1">
          E.g. 24 = full refund if cancelled at least 24 hours before
        </p>
      </div>

      <div className="form-group">
        <label className="form-label">
          Partial Refund If Cancelled
          <span className="form-label-hint">Hours before slot starts</span>
        </label>
        <input
          type="number"
          className="form-input"
          min="0"
          max="48"
          value={policy.partialRefundHoursBefore}
          onChange={(e) => setPolicy({ ...policy, partialRefundHoursBefore: Number(e.target.value) })}
        />
      </div>

      <div className="form-group">
        <label className="form-label">
          Partial Refund Percentage
          <span className="form-label-hint">% refunded for partial cancellations</span>
        </label>
        <input
          type="number"
          className="form-input"
          min="0"
          max="100"
          value={policy.partialRefundPercent}
          onChange={(e) => setPolicy({ ...policy, partialRefundPercent: Number(e.target.value) })}
        />
      </div>

      <div className="form-group">
        <label className="flex items-center" style={{ gap: '8px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={policy.noRefundAfterStart}
            onChange={(e) => setPolicy({ ...policy, noRefundAfterStart: e.target.checked })}
          />
          <span>No refund after slot has started</span>
        </label>
      </div>

      <button type="submit" className="btn btn-primary mt-4" disabled={saving}>
        {saving ? 'Saving...' : 'Save Policy'}
      </button>
    </form>
  )
}

// ═══════════════════════════════════════════════════════════════════════════
// DOMAIN TAB
// ═══════════════════════════════════════════════════════════════════════════
const DomainTab = ({ center, onUpdate }) => {
  const [domain, setDomain]   = useState(center?.customDomain ?? '')
  const [verifying, setVerifying] = useState(false)

  const handleVerify = async () => {
    if (!domain) {
      toast.error('Enter a domain first')
      return
    }

    setVerifying(true)
    try {
      await verifyDomainApi(domain)
      toast.success('Domain verified successfully!')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Verification failed')
    } finally {
      setVerifying(false)
    }
  }

  const isPro = ['pro', 'enterprise'].includes(center?.subscriptionPlan)

  return (
    <div>
      {/* Subdomain Info */}
      <div className="settings-card">
        <h3 className="settings-card-title">Your Subdomain</h3>
        <div className="domain-display">
          <span className="domain-display-protocol">https://</span>
          <strong className="domain-display-name">{center?.slug}</strong>
          <span className="domain-display-protocol">.reccenteros.com</span>
        </div>
        <p className="text-sm text-muted mt-2">
          This is your free subdomain. Members can access your center here.
        </p>
      </div>

      {/* Custom Domain */}
      <div className="settings-card mt-4">
        <h3 className="settings-card-title">
          Custom Domain
          {!isPro && <span className="badge badge-warning ml-2">Pro Plan Required</span>}
        </h3>

        {!isPro ? (
          <div className="upgrade-notice">
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>⭐</div>
            <p>Upgrade to Pro to connect your own custom domain</p>
            <button className="btn btn-primary mt-3">Upgrade Plan</button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted mb-4">
              Use your own domain (e.g. peakfitness.com.np) instead of the subdomain.
            </p>

            <div className="form-group">
              <label className="form-label">Custom Domain</label>
              <div className="flex flex-gap-2">
                <input
                  type="text"
                  className="form-input"
                  placeholder="example.com"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleVerify}
                  disabled={verifying}
                >
                  {verifying ? 'Verifying...' : 'Verify'}
                </button>
              </div>

              {center?.customDomain && (
                <p className="text-sm mt-2">
                  {center.customDomainVerified
                    ? <span style={{ color: 'var(--color-success)' }}>
                        ✅ Verified: {center.customDomain}
                      </span>
                    : <span style={{ color: 'var(--color-warning)' }}>
                        ⏳ Pending verification: {center.customDomain}
                      </span>}
                </p>
              )}
            </div>

            {/* DNS Instructions */}
            <div className="dns-instructions">
              <h4>📋 DNS Setup Instructions</h4>
              <p className="text-sm text-muted mb-2">
                Add the following CNAME record at your domain registrar:
              </p>
              <div className="dns-record">
                <div><strong>Type:</strong> CNAME</div>
                <div><strong>Name:</strong> @ (or your subdomain)</div>
                <div><strong>Value:</strong> centers.reccenteros.com</div>
                <div><strong>TTL:</strong> 3600</div>
              </div>
              <p className="text-xs text-muted mt-2">
                DNS changes can take up to 24 hours to propagate.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default CenterSettings