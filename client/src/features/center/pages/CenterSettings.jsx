import { useState, useEffect, useCallback } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import toast          from 'react-hot-toast'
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

import {
  getPaymentSettingsApi,
  updatePaymentSettingsApi,
  uploadPaymentQRApi,
  deletePaymentQRApi,
  addBankAccountApi,
  removeBankAccountApi,
  toggleBankAccountApi,
} from '../../payment/services/payment.api'


import LandingTab from '../components/Landing/LandingTab'
import {
  BuildingIcon, PaletteIcon, LayoutIcon, ClockIcon,
  GridIcon, RefundIcon, GlobeIcon,PaymentIcon,
  UploadIcon, PlusIcon, TrashIcon, SaveIcon,
  CheckCircleIcon, ClockPendingIcon, StarIcon,
  ClipboardIcon, CopyIcon,CashIcon,BankIcon,
  FACILITY_ICON_MAP,
} from '../components/CenterIcons'
import '../center.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const FACILITIES = [
  { id: 'futsal',   name: 'Futsal'   },
  { id: 'gym',      name: 'Gym'      },
  { id: 'swimming', name: 'Swimming' },
  { id: 'cardio',   name: 'Cardio'   },
  { id: 'zumba',    name: 'Zumba'    },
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
  { id: 'basic',      label: 'Basic Info',    Icon: BuildingIcon  },
  { id: 'branding',   label: 'Branding',      Icon: PaletteIcon   },
  { id: 'landing',    label: 'Landing Page',  Icon: LayoutIcon    },
  { id: 'hours',      label: 'Hours',         Icon: ClockIcon     },
  { id: 'facilities', label: 'Facilities',    Icon: GridIcon      },
  { id: 'refund',     label: 'Refund Policy', Icon: RefundIcon    },
  { id: 'domain',     label: 'Domain',        Icon: GlobeIcon     },
  {id: 'payment',     label: 'Payments',      Icon: PaymentIcon   },
]



// ─── Skeleton ─────────────────────────────────────────────────────────────────

const SettingsSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
      {[80,70,90,60,80,90,70].map((w, i) => (
        <div
          key={i}
          className="cs-skeleton"
          style={{ width: w, height: 36, borderRadius: 8, animationDelay: `${i * 50}ms` }}
        />
      ))}
    </div>
    <div className="settings-card">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[200,160,180,120].map((w, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div className="cs-skeleton" style={{ width: 80, height: 12 }} />
            <div className="cs-skeleton" style={{ width: '100%', height: 38 }} />
          </div>
        ))}
      </div>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const CenterSettings = () => {
  const [activeTab, setActiveTab] = useState('basic')
  const [center, setCenter]       = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchCenter = useCallback(async () => {
    try {
      const res = await getCurrentCenterApi()
      setCenter(res.data?.data)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load center')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchCenter() }, [fetchCenter])

  return (
    <DashboardShell>
      <div className="cs-root">
        <div className="cs-page">

          {/* ── Header ── */}
          <div className="cs-header">
            <div className="cs-header-left">
              <span className="cs-eyebrow">Owner</span>
              <h1 className="cs-title">Center Settings</h1>
            </div>
            {center?.subscriptionPlan && (
              <span className="cs-plan-pill">
                {center.subscriptionPlan} Plan
              </span>
            )}
          </div>

          {isLoading ? (
            <SettingsSkeleton />
          ) : (
            <>
              {/* ── Tab Bar ── */}
              <div className="settings-tabs">
                {TABS.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    className={`settings-tab${activeTab === id ? ' active' : ''}`}
                    onClick={() => setActiveTab(id)}
                  >
                    <Icon />
                    {label}
                  </button>
                ))}
              </div>

              {/* ── Tab Content ── */}
              <div className="settings-tab-content">
                {activeTab === 'basic'      && <BasicInfoTab    center={center} onUpdate={fetchCenter} />}
                {activeTab === 'branding'   && <BrandingTab     center={center} onUpdate={fetchCenter} />}
                {activeTab === 'landing'    && <LandingTab />}
                {activeTab === 'hours'      && <HoursTab        center={center} onUpdate={fetchCenter} />}
                {activeTab === 'facilities' && <FacilitiesTab   center={center} onUpdate={fetchCenter} />}
                {activeTab === 'refund'     && <RefundTab       center={center} onUpdate={fetchCenter} />}
                {activeTab === 'domain'     && <DomainTab       center={center} onUpdate={fetchCenter} />}
                {activeTab === 'payment'    && <PaymentSettingsTab center={center} onUpdate={fetchCenter} />}
              </div>
            </>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

// ═══════════════════════════════════════════════════════════════
// BASIC INFO TAB
// ═══════════════════════════════════════════════════════════════

const BasicInfoTab = ({ center, onUpdate }) => {
  const [form, setForm] = useState({
    name   : center?.name    ?? '',
    email  : center?.email   ?? '',
    phone  : center?.phone   ?? '',
    address: center?.address ?? '',
    city   : center?.city    ?? '',
  })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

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
    <form onSubmit={handleSubmit}>
      <div className="settings-card">
        <h3 className="settings-card-title">
          <BuildingIcon />
          Basic Information
        </h3>

        <div className="settings-grid">
          <div className="form-group">
            <label className="form-label">Center Name</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="Peak Fitness Center"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="hello@center.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="+977 98XXXXXXXX"
            />
          </div>

          <div className="form-group">
            <label className="form-label">City</label>
            <input
              type="text"
              className="form-input"
              value={form.city}
              onChange={(e) => set('city', e.target.value)}
              placeholder="Kathmandu"
            />
          </div>

          <div className="form-group span-2">
            <label className="form-label">Address</label>
            <input
              type="text"
              className="form-input"
              value={form.address}
              onChange={(e) => set('address', e.target.value)}
              placeholder="Thamel, Kathmandu 44600"
            />
          </div>
        </div>

        <button
          type="submit"
          className="cs-btn cs-btn-primary"
          disabled={saving}
        >
          <SaveIcon />
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  )
}

// ═══════════════════════════════════════════════════════════════
// BRANDING TAB
// ═══════════════════════════════════════════════════════════════

const BrandingTab = ({ center, onUpdate }) => {
  const [form, setForm] = useState({
    primaryColor: center?.branding?.primaryColor ?? '#0f766e',
    tagline     : center?.branding?.tagline      ?? '',
    ga4Id       : center?.branding?.ga4Id        ?? '',
    metaPixelId : center?.branding?.metaPixelId  ?? '',
  })
  const [saving,    setSaving]    = useState(false)
  const [uploading, setUploading] = useState(false)

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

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
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Logo must be under 5MB')
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('logo', file)
      await uploadLogoApi(fd)
      toast.success('Logo uploaded')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      {/* Logo */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          <PaletteIcon />
          Logo
        </h3>

        <div className="branding-logo-row">
          <div className="branding-logo-preview">
            {center?.branding?.logo
              ? <img src={center.branding.logo} alt="Logo" />
              : <span className="branding-logo-empty">No logo</span>
            }
          </div>
          <div className="branding-logo-info">
            <label
              className="cs-btn cs-btn-ghost cs-btn-sm"
              style={{ cursor: 'pointer' }}
            >
              <UploadIcon />
              {uploading ? 'Uploading…' : 'Upload Logo'}
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
                disabled={uploading}
              />
            </label>
            <span className="branding-logo-hint">
              Recommended: 200×60px · PNG or SVG · transparent background
            </span>
          </div>
        </div>
      </div>

      {/* Brand settings form */}
      <form onSubmit={handleSubmit}>
        <div className="settings-card">
          <h3 className="settings-card-title">Brand Identity</h3>

          {/* Color */}
          <div className="form-group">
            <label className="form-label">Primary Color</label>
            <div className="color-picker-row">
              <input
                type="color"
                className="color-picker-input"
                value={form.primaryColor}
                onChange={(e) => set('primaryColor', e.target.value)}
              />
              <input
                type="text"
                className="form-input"
                value={form.primaryColor}
                onChange={(e) => set('primaryColor', e.target.value)}
                placeholder="#0f766e"
                style={{ flex: 1 }}
              />
              <div
                className="color-preview-swatch"
                style={{ background: form.primaryColor }}
              />
            </div>
          </div>

          {/* Tagline */}
          <div className="form-group">
            <label className="form-label">
              Tagline
              <span className="form-label-hint">Max 120 chars</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={form.tagline}
              onChange={(e) => set('tagline', e.target.value)}
              placeholder="Nepal's premier fitness destination"
              maxLength={120}
            />
          </div>

          {/* Analytics divider */}
          <div className="cs-section-divider">
            <span className="cs-section-divider-title">Analytics Tracking</span>
            <div className="cs-section-divider-line" />
          </div>

          <div className="settings-grid">
            <div className="form-group">
              <label className="form-label">
                Google Analytics 4
                <span className="form-label-hint">G-XXXXXXXXXX</span>
              </label>
              <input
                type="text"
                className="form-input"
                value={form.ga4Id}
                onChange={(e) => set('ga4Id', e.target.value)}
                placeholder="G-XXXXXXXXXX"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Meta Pixel ID
                <span className="form-label-hint">Facebook</span>
              </label>
              <input
                type="text"
                className="form-input"
                value={form.metaPixelId}
                onChange={(e) => set('metaPixelId', e.target.value)}
                placeholder="1234567890"
              />
            </div>
          </div>

          <button
            type="submit"
            className="cs-btn cs-btn-primary"
            disabled={saving}
          >
            <SaveIcon />
            {saving ? 'Saving…' : 'Save Branding'}
          </button>
        </div>
      </form>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// HOURS TAB
// ═══════════════════════════════════════════════════════════════

const HoursTab = ({ center, onUpdate }) => {
  const [hours, setHours] = useState(() => {
    const def    = center?.operatingHours?.default        ?? { open: '06:00', close: '22:00' }
    const weekly = center?.operatingHours?.weeklySchedule ?? {}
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
  const [saving, setSaving] = useState(false)

  const setWeekly = (dayKey, field, value) =>
    setHours((prev) => ({
      ...prev,
      weekly: {
        ...prev.weekly,
        [dayKey]: { ...prev.weekly[dayKey], [field]: value },
      },
    }))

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
    if (!newHoliday.date) return toast.error('Date is required')
    try {
      await addHolidayApi(newHoliday)
      setHolidays((prev) => [...prev, newHoliday])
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
      setHolidays((prev) => prev.filter((h) => h.date !== date))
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
        <h3 className="settings-card-title">
          <ClockIcon />
          Default Hours
        </h3>
        <p className="settings-card-desc">
          These apply to days without a specific override.
        </p>

        <div className="settings-grid">
          <div className="form-group">
            <label className="form-label">Opens</label>
            <input
              type="time"
              className="form-input"
              value={hours.default.open}
              onChange={(e) => setHours({ ...hours, default: { ...hours.default, open: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Closes</label>
            <input
              type="time"
              className="form-input"
              value={hours.default.close}
              onChange={(e) => setHours({ ...hours, default: { ...hours.default, close: e.target.value } })}
            />
          </div>
        </div>
      </div>

      {/* Weekly Override */}
      <div className="settings-card">
        <h3 className="settings-card-title">Weekly Schedule</h3>
        <p className="settings-card-desc">
          Leave empty to use default hours. Fill in to override specific days.
        </p>

        <div className="weekly-hours-list">
          {DAYS.map((day) => (
            <div key={day.key} className="weekly-hours-row">
              <span className="weekly-hours-day">{day.label}</span>
              <input
                type="time"
                className="form-input"
                value={hours.weekly[day.key].open}
                onChange={(e) => setWeekly(day.key, 'open', e.target.value)}
              />
              <span className="weekly-hours-sep">to</span>
              <input
                type="time"
                className="form-input"
                value={hours.weekly[day.key].close}
                onChange={(e) => setWeekly(day.key, 'close', e.target.value)}
              />
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16 }}>
          <button
            type="button"
            className="cs-btn cs-btn-primary"
            onClick={handleSaveHours}
            disabled={saving}
          >
            <SaveIcon />
            {saving ? 'Saving…' : 'Save Hours'}
          </button>
        </div>
      </div>

      {/* Holidays */}
      <div className="settings-card">
        <h3 className="settings-card-title">Holidays & Special Days</h3>

        {/* Add form */}
        <div className="holiday-add-row">
          <input
            type="date"
            className="form-input"
            value={newHoliday.date}
            onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })}
            style={{ flex: 1 }}
          />
          <input
            type="text"
            className="form-input"
            placeholder="Reason (e.g. Dashain)"
            value={newHoliday.reason}
            onChange={(e) => setNewHoliday({ ...newHoliday, reason: e.target.value })}
            style={{ flex: 2 }}
          />
          <label className="holiday-closed-toggle">
            <input
              type="checkbox"
              checked={newHoliday.closed}
              onChange={(e) => setNewHoliday({ ...newHoliday, closed: e.target.checked })}
            />
            Closed all day
          </label>
          <button
            type="button"
            className="cs-btn cs-btn-primary cs-btn-sm"
            onClick={handleAddHoliday}
          >
            <PlusIcon />
            Add
          </button>
        </div>

        {/* Holiday list */}
        {holidays.length > 0 && (
          <div className="holiday-list">
            {holidays.map((h) => (
              <div key={h.date} className="holiday-item">
                <div className="holiday-item-left">
                  <span className="holiday-date">{h.date}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {h.reason && (
                      <span className="holiday-reason">{h.reason}</span>
                    )}
                    {h.closed && (
                      <span className="holiday-closed-badge">Closed</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="cs-btn cs-btn-danger cs-btn-sm"
                  onClick={() => handleRemoveHoliday(h.date)}
                >
                  <TrashIcon />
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

// ═══════════════════════════════════════════════════════════════
// FACILITIES TAB
// ═══════════════════════════════════════════════════════════════

const FacilitiesTab = ({ center, onUpdate }) => {
  const [enabled, setEnabled] = useState(center?.enabledFacilities ?? [])

  const handleToggle = async (facilityId) => {
    const shouldEnable = !enabled.includes(facilityId)
    try {
      const res = await toggleFacilityApi(facilityId, shouldEnable)
      const updated = res.data?.data?.enabledFacilities ?? []
      setEnabled(updated)
      toast.success(`${facilityId} ${shouldEnable ? 'enabled' : 'disabled'}`)
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Toggle failed')
    }
  }

  return (
    <div className="settings-card">
      <h3 className="settings-card-title">
        <GridIcon />
        Enabled Facilities
      </h3>
      <p className="settings-card-desc">
        Disabled facilities are hidden from members and cannot be booked.
      </p>

      <div className="facility-toggle-list">
        {FACILITIES.map(({ id, name }) => {
          const Icon      = FACILITY_ICON_MAP[id]
          const isEnabled = enabled.includes(id)

          return (
            <div key={id} className="facility-toggle-item">
              <div className="facility-toggle-left">
                <div className="facility-toggle-icon">
                  {Icon && <Icon />}
                </div>
                <div>
                  <div className="facility-toggle-name">{name}</div>
                  <div className="facility-toggle-status">
                    {isEnabled ? 'Visible to members' : 'Hidden from members'}
                  </div>
                </div>
              </div>

              <div
                className={`toggle-switch${isEnabled ? ' active' : ''}`}
                onClick={() => handleToggle(id)}
                role="switch"
                aria-checked={isEnabled}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleToggle(id)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// REFUND TAB
// ═══════════════════════════════════════════════════════════════

const RefundTab = ({ center, onUpdate }) => {
  const [policy, setPolicy] = useState({
    fullRefundHoursBefore   : center?.refundPolicy?.fullRefundHoursBefore    ?? 24,
    partialRefundHoursBefore: center?.refundPolicy?.partialRefundHoursBefore ?? 2,
    partialRefundPercent    : center?.refundPolicy?.partialRefundPercent     ?? 50,
    noRefundAfterStart      : center?.refundPolicy?.noRefundAfterStart       ?? true,
  })
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setPolicy((prev) => ({ ...prev, [k]: v }))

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
    <form onSubmit={handleSubmit}>
      <div className="settings-card">
        <h3 className="settings-card-title">
          <RefundIcon />
          Refund Policy
        </h3>
        <p className="settings-card-desc">
          Configure how refunds are handled for cancelled bookings.
        </p>

        <div className="form-group">
          <label className="form-label">
            Full Refund Window
            <span className="form-label-hint">Hours before slot</span>
          </label>
          <input
            type="number"
            className="form-input"
            min="0"
            max="168"
            value={policy.fullRefundHoursBefore}
            onChange={(e) => set('fullRefundHoursBefore', Number(e.target.value))}
          />
          <span style={{ fontSize: 12, color: 'var(--cs-text-4)', marginTop: 4 }}>
            Members get 100% refund if cancelled {policy.fullRefundHoursBefore}+ hours before
          </span>
        </div>

        <div className="form-group">
          <label className="form-label">
            Partial Refund Window
            <span className="form-label-hint">Hours before slot</span>
          </label>
          <input
            type="number"
            className="form-input"
            min="0"
            max="48"
            value={policy.partialRefundHoursBefore}
            onChange={(e) => set('partialRefundHoursBefore', Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label className="form-label">
            Partial Refund Amount
            <span className="form-label-hint">% returned</span>
          </label>
          <input
            type="number"
            className="form-input"
            min="0"
            max="100"
            value={policy.partialRefundPercent}
            onChange={(e) => set('partialRefundPercent', Number(e.target.value))}
          />
        </div>

        <div className="form-group">
          <label
            style={{
              display   : 'flex',
              alignItems: 'center',
              gap       : 8,
              cursor    : 'pointer',
              fontSize  : 13,
              fontWeight: 500,
              color     : 'var(--cs-text-2)',
            }}
          >
            <input
              type="checkbox"
              style={{ width: 14, height: 14, accentColor: 'var(--cs-accent)' }}
              checked={policy.noRefundAfterStart}
              onChange={(e) => set('noRefundAfterStart', e.target.checked)}
            />
            No refund after slot has already started
          </label>
        </div>

        <button
          type="submit"
          className="cs-btn cs-btn-primary"
          disabled={saving}
        >
          <SaveIcon />
          {saving ? 'Saving…' : 'Save Policy'}
        </button>
      </div>
    </form>
  )
}

// ═══════════════════════════════════════════════════════════════
// DOMAIN TAB
// ═══════════════════════════════════════════════════════════════

const DomainTab = ({ center, onUpdate }) => {
  const [domain,    setDomain]    = useState(center?.customDomain ?? '')
  const [verifying, setVerifying] = useState(false)
  const [copied,    setCopied]    = useState(false)

  const isPro = ['pro', 'enterprise'].includes(center?.subscriptionPlan)

  const handleVerify = async () => {
    if (!domain.trim()) return toast.error('Enter a domain first')
    setVerifying(true)
    try {
      await verifyDomainApi(domain)
      toast.success('Domain verified!')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Verification failed')
    } finally {
      setVerifying(false)
    }
  }

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const subdomain = `${center?.slug}.reccenteros.com`

  return (
    <div>
      {/* Subdomain */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          <GlobeIcon />
          Your Subdomain
        </h3>
        <p className="settings-card-desc">
          This is your free URL. Members can access your center page here.
        </p>

        <div className="domain-display">
          <span className="domain-display-protocol">https://</span>
          <span className="domain-display-name">{center?.slug}</span>
          <span className="domain-display-protocol">.reccenteros.com</span>
        </div>

        <button
          type="button"
          className="cs-btn cs-btn-ghost cs-btn-sm"
          onClick={() => handleCopy(`https://${subdomain}`)}
          style={{ marginTop: 8 }}
        >
          <CopyIcon />
          {copied ? 'Copied!' : 'Copy URL'}
        </button>
      </div>

      {/* Custom Domain */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          Custom Domain
          {!isPro && (
            <span
              style={{
                display    : 'inline-flex',
                alignItems : 'center',
                gap        : 4,
                fontSize   : 11,
                fontWeight : 600,
                padding    : '2px 9px',
                borderRadius: 100,
                background : 'var(--cs-amber-bg)',
                color      : 'var(--cs-amber)',
                border     : '1px solid var(--cs-amber-border)',
                marginLeft : 8,
              }}
            >
              Pro Required
            </span>
          )}
        </h3>

        {!isPro ? (
          <div className="upgrade-notice">
            <div className="upgrade-notice-icon">
              <StarIcon />
            </div>
            <div className="upgrade-notice-title">Upgrade to Pro</div>
            <div className="upgrade-notice-desc">
              Connect your own domain (e.g. peakfitness.com.np) and build your brand.
            </div>
            <a href="/owner/billing" className="cs-btn cs-btn-primary">
              Upgrade Plan
            </a>
          </div>
        ) : (
          <>
            <p className="settings-card-desc">
              Use your own domain instead of the free subdomain.
            </p>

            <div className="form-group">
              <label className="form-label">Custom Domain</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="peakfitness.com.np"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  style={{ flex: 1 }}
                />
                <button
                  type="button"
                  className="cs-btn cs-btn-primary"
                  onClick={handleVerify}
                  disabled={verifying}
                  style={{ flexShrink: 0 }}
                >
                  {verifying ? 'Verifying…' : 'Verify'}
                </button>
              </div>

              {center?.customDomain && (
                <div style={{ marginTop: 8 }}>
                  <span
                    className={`domain-status ${center.customDomainVerified ? 'verified' : 'pending'}`}
                  >
                    {center.customDomainVerified
                      ? <><CheckCircleIcon /> Verified: {center.customDomain}</>
                      : <><ClockPendingIcon /> Pending: {center.customDomain}</>
                    }
                  </span>
                </div>
              )}
            </div>

            {/* DNS Instructions */}
            <div className="dns-instructions">
              <div className="dns-instructions-title">
                <ClipboardIcon />
                DNS Setup Instructions
              </div>
              <p style={{ fontSize: 12, color: 'var(--cs-text-3)', margin: '0 0 10px' }}>
                Add this CNAME record at your domain registrar:
              </p>
              <div className="dns-record">
                {[
                  ['Type',  'CNAME'],
                  ['Name',  '@ (or your subdomain)'],
                  ['Value', 'centers.reccenteros.com'],
                  ['TTL',   '3600'],
                ].map(([key, val]) => (
                  <div key={key} className="dns-record-row">
                    <span className="dns-record-key">{key}</span>
                    <span className="dns-record-val">{val}</span>
                    {key === 'Value' && (
                      <button
                        type="button"
                        className="dns-copy-btn"
                        onClick={() => handleCopy(val)}
                      >
                        <CopyIcon />
                        Copy
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p style={{ fontSize: 11, color: 'var(--cs-text-4)', marginTop: 8 }}>
                DNS changes can take up to 24 hours to propagate.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════
// PAYMENT SETTINGS TAB
// ═══════════════════════════════════════════════════════════════

const PaymentSettingsTab = ({ center, onUpdate }) => {
  const [settings,  setSettings]  = useState(null)
  const [loading,   setLoading]   = useState(true)
  const [saving,    setSaving]    = useState(false)

  // ── Local state for each section ──
  const [cashEnabled,         setCashEnabled]         = useState(true)
  const [bankEnabled,         setBankEnabled]         = useState(false)
  const [esewaEnabled,        setEsewaEnabled]        = useState(false)
  const [esewaNumber,         setEsewaNumber]         = useState('')
  const [esewaName,           setEsewaName]           = useState('')
  const [esewaQR,             setEsewaQR]             = useState(null)
  const [khaltiEnabled,       setKhaltiEnabled]       = useState(false)
  const [khaltiNumber,        setKhaltiNumber]        = useState('')
  const [khaltiName,          setKhaltiName]          = useState('')
  const [khaltiQR,            setKhaltiQR]            = useState(null)
  const [bankAccounts,        setBankAccounts]        = useState([])
  const [uploadingQR,         setUploadingQR]         = useState(null) // 'esewa' | 'khalti' | null

  // ── New bank account form ──
  const [newBank, setNewBank] = useState({
    bankName: '', accountName: '', accountNumber: '', branch: '', ifscCode: '',
  })
  const [addingBank, setAddingBank] = useState(false)

  const loadSettings = async () => {
    setLoading(true)
    try {
      const res  = await getPaymentSettingsApi()
      const data = res.data?.data || {}
      setSettings(data)
      setCashEnabled(data.cashEnabled  !== false)
      setBankEnabled(data.bankTransferEnabled === true)
      setEsewaEnabled(data.esewa?.enabled === true)
      setEsewaNumber(data.esewa?.number  || '')
      setEsewaName(data.esewa?.name      || '')
      setEsewaQR(data.esewa?.qrImage     || null)
      setKhaltiEnabled(data.khalti?.enabled === true)
      setKhaltiNumber(data.khalti?.number  || '')
      setKhaltiName(data.khalti?.name      || '')
      setKhaltiQR(data.khalti?.qrImage     || null)
      setBankAccounts(data.bankAccounts    || [])
    } catch {
      toast.error('Failed to load payment settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadSettings() }, [])

  // ── Save all settings ──
  const handleSave = async () => {
    setSaving(true)
    try {
      await updatePaymentSettingsApi({
        cashEnabled,
        bankTransferEnabled: bankEnabled,
        esewaEnabled,
        esewaNumber : esewaNumber.trim(),
        esewaName   : esewaName.trim(),
        khaltiEnabled,
        khaltiNumber: khaltiNumber.trim(),
        khaltiName  : khaltiName.trim(),
      })
      toast.success('Payment settings saved')
      onUpdate()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  // ── Upload QR ──
  const handleQRUpload = async (type, file) => {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return toast.error('Max 5MB')
    setUploadingQR(type)
    try {
      const fd = new FormData()
      fd.append('qr', file)
      const res = await uploadPaymentQRApi(type, fd)
      const url = res.data?.data?.qrImage
      if (type === 'esewa')  setEsewaQR(url)
      if (type === 'khalti') setKhaltiQR(url)
      toast.success(`${type} QR uploaded`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploadingQR(null)
    }
  }

  // ── Delete QR ──
  const handleQRDelete = async (type) => {
    try {
      await deletePaymentQRApi(type)
      if (type === 'esewa')  setEsewaQR(null)
      if (type === 'khalti') setKhaltiQR(null)
      toast.success('QR removed')
    } catch {
      toast.error('Failed to remove QR')
    }
  }

  // ── Add bank account ──
  const handleAddBank = async () => {
    if (!newBank.bankName || !newBank.accountName || !newBank.accountNumber) {
      return toast.error('Bank name, account name, and number are required')
    }
    setAddingBank(true)
    try {
      const res = await addBankAccountApi(newBank)
      setBankAccounts(res.data?.data || [])
      setNewBank({ bankName: '', accountName: '', accountNumber: '', branch: '', ifscCode: '' })
      toast.success('Bank account added')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add')
    } finally {
      setAddingBank(false)
    }
  }

  // ── Remove bank account ──
  const handleRemoveBank = async (id) => {
    try {
      await removeBankAccountApi(id)
      setBankAccounts((prev) => prev.filter((b) => b._id !== id))
      toast.success('Account removed')
    } catch {
      toast.error('Failed to remove')
    }
  }

  // ── Toggle bank account ──
  const handleToggleBank = async (id, current) => {
    try {
      const res = await toggleBankAccountApi(id, !current)
      setBankAccounts(res.data?.data || [])
    } catch {
      toast.error('Toggle failed')
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {[120, 200, 160].map((h, i) => (
          <div
            key={i}
            className="cs-skeleton"
            style={{ height: h, borderRadius: 12, animationDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
    )
  }

  return (
    <div>

      {/* ═══ SECTION: Cash ═══ */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          <CashIcon />
          Cash Payments
        </h3>
        <p className="settings-card-desc">
          Members pay at the counter. Staff collects and confirms.
        </p>

        <div className="pmt-toggle-row">
          <div>
            <div className="pmt-toggle-label">Accept cash payments</div>
            <div className="pmt-toggle-desc">
              Members can choose "Pay at Counter" during booking
            </div>
          </div>
          <div
            className={`toggle-switch${cashEnabled ? ' active' : ''}`}
            onClick={() => setCashEnabled(!cashEnabled)}
            role="switch"
            aria-checked={cashEnabled}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setCashEnabled(!cashEnabled)}
          />
        </div>
      </div>

      {/* ═══ SECTION: eSewa ═══ */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          <div className="qr-brand-badge" style={{ background: '#60bb46', marginRight: 4 }}>
            eSewa
          </div>
          eSewa Personal QR
        </h3>
        <p className="settings-card-desc">
          Members scan your personal eSewa QR or send to your number, then upload screenshot.
        </p>

        {/* Toggle */}
        <div className="pmt-toggle-row" style={{ marginBottom: 20 }}>
          <div>
            <div className="pmt-toggle-label">Enable eSewa payments</div>
          </div>
          <div
            className={`toggle-switch${esewaEnabled ? ' active' : ''}`}
            onClick={() => setEsewaEnabled(!esewaEnabled)}
            role="switch"
            aria-checked={esewaEnabled}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setEsewaEnabled(!esewaEnabled)}
          />
        </div>

        {esewaEnabled && (
          <>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">eSewa Number *</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="98XXXXXXXX"
                  value={esewaNumber}
                  onChange={(e) => setEsewaNumber(e.target.value)}
                  maxLength={10}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Account Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Your name as on eSewa"
                  value={esewaName}
                  onChange={(e) => setEsewaName(e.target.value)}
                />
              </div>
            </div>

            {/* QR Upload */}
            <div className="form-group">
              <label className="form-label">eSewa QR Code</label>
              <div className="pmt-qr-upload-row">
                {esewaQR ? (
                  <div className="pmt-qr-preview-wrap">
                    <img src={esewaQR} alt="eSewa QR" className="pmt-qr-preview" />
                    <button
                      type="button"
                      className="cs-btn cs-btn-danger cs-btn-sm"
                      onClick={() => handleQRDelete('esewa')}
                    >
                      <TrashIcon />
                      Remove QR
                    </button>
                  </div>
                ) : (
                  <label className="pmt-qr-upload-label">
                    <div className="pmt-qr-upload-icon">
                      <UploadIcon />
                    </div>
                    <span className="pmt-qr-upload-text">
                      {uploadingQR === 'esewa' ? 'Uploading…' : 'Upload your eSewa QR'}
                    </span>
                    <span className="pmt-qr-upload-hint">
                      Download from eSewa app → Profile → My QR
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      disabled={uploadingQR === 'esewa'}
                      onChange={(e) => handleQRUpload('esewa', e.target.files?.[0])}
                    />
                  </label>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* ═══ SECTION: Khalti ═══ */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          <div className="qr-brand-badge" style={{ background: '#5C2D91', marginRight: 4 }}>
            Khalti
          </div>
          Khalti Personal Number
        </h3>
        <p className="settings-card-desc">
          Members send to your Khalti number and upload the screenshot.
        </p>

        <div className="pmt-toggle-row" style={{ marginBottom: 20 }}>
          <div>
            <div className="pmt-toggle-label">Enable Khalti payments</div>
          </div>
          <div
            className={`toggle-switch${khaltiEnabled ? ' active' : ''}`}
            onClick={() => setKhaltiEnabled(!khaltiEnabled)}
            role="switch"
            aria-checked={khaltiEnabled}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setKhaltiEnabled(!khaltiEnabled)}
          />
        </div>

        {khaltiEnabled && (
          <>
            <div className="settings-grid">
              <div className="form-group">
                <label className="form-label">Khalti Number *</label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="98XXXXXXXX"
                  value={khaltiNumber}
                  onChange={(e) => setKhaltiNumber(e.target.value)}
                  maxLength={10}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Account Name</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Your name as on Khalti"
                  value={khaltiName}
                  onChange={(e) => setKhaltiName(e.target.value)}
                />
              </div>
            </div>

            {khaltiQR ? (
              <div className="form-group">
                <label className="form-label">Khalti QR (optional)</label>
                <div className="pmt-qr-preview-wrap">
                  <img src={khaltiQR} alt="Khalti QR" className="pmt-qr-preview" />
                  <button
                    type="button"
                    className="cs-btn cs-btn-danger cs-btn-sm"
                    onClick={() => handleQRDelete('khalti')}
                  >
                    <TrashIcon />
                    Remove QR
                  </button>
                </div>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Khalti QR (optional)</label>
                <label className="pmt-qr-upload-label">
                  <div className="pmt-qr-upload-icon"><UploadIcon /></div>
                  <span className="pmt-qr-upload-text">
                    {uploadingQR === 'khalti' ? 'Uploading…' : 'Upload Khalti QR (optional)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    disabled={uploadingQR === 'khalti'}
                    onChange={(e) => handleQRUpload('khalti', e.target.files?.[0])}
                  />
                </label>
              </div>
            )}
          </>
        )}
      </div>

      {/* ═══ SECTION: Bank Transfer ═══ */}
      <div className="settings-card">
        <h3 className="settings-card-title">
          <BankIcon />
          Bank Transfer
        </h3>
        <p className="settings-card-desc">
          Members transfer to your bank account and upload screenshot.
        </p>

        <div className="pmt-toggle-row" style={{ marginBottom: 20 }}>
          <div>
            <div className="pmt-toggle-label">Enable bank transfer</div>
            <div className="pmt-toggle-desc">
              Requires at least one active bank account below
            </div>
          </div>
          <div
            className={`toggle-switch${bankEnabled ? ' active' : ''}`}
            onClick={() => setBankEnabled(!bankEnabled)}
            role="switch"
            aria-checked={bankEnabled}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setBankEnabled(!bankEnabled)}
          />
        </div>

        {/* Existing accounts */}
        {bankAccounts.length > 0 && (
          <div className="pmt-bank-list">
            {bankAccounts.map((acct) => (
              <div key={acct._id} className="pmt-bank-item">
                <div className="pmt-bank-item-left">
                  <div className="pmt-bank-item-name">{acct.bankName}</div>
                  <div className="pmt-bank-item-detail">
                    {acct.accountName} · {acct.accountNumber}
                    {acct.branch && ` · ${acct.branch}`}
                  </div>
                </div>
                <div className="pmt-bank-item-actions">
                  <div
                    className={`toggle-switch${acct.isActive ? ' active' : ''}`}
                    style={{ transform: 'scale(0.8)' }}
                    onClick={() => handleToggleBank(acct._id, acct.isActive)}
                    role="switch"
                    aria-checked={acct.isActive}
                    tabIndex={0}
                  />
                  <button
                    type="button"
                    className="cs-btn cs-btn-danger cs-btn-sm"
                    onClick={() => handleRemoveBank(acct._id)}
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add bank form */}
        <div className="pmt-add-bank">
          <h4 className="pmt-add-bank-title">Add Bank Account</h4>
          <div className="settings-grid">
            <div className="form-group">
              <label className="form-label">Bank Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. NIC Asia Bank"
                value={newBank.bankName}
                onChange={(e) => setNewBank({ ...newBank, bankName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Account Name *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Name on account"
                value={newBank.accountName}
                onChange={(e) => setNewBank({ ...newBank, accountName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Account Number *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. 0070101001234"
                value={newBank.accountNumber}
                onChange={(e) => setNewBank({ ...newBank, accountNumber: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Branch</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Thamel"
                value={newBank.branch}
                onChange={(e) => setNewBank({ ...newBank, branch: e.target.value })}
              />
            </div>
          </div>
          <button
            type="button"
            className="cs-btn cs-btn-ghost cs-btn-sm"
            onClick={handleAddBank}
            disabled={addingBank}
          >
            <PlusIcon />
            {addingBank ? 'Adding…' : 'Add Account'}
          </button>
        </div>
      </div>

      {/* ═══ SAVE BUTTON ═══ */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          type="button"
          className="cs-btn cs-btn-primary"
          onClick={handleSave}
          disabled={saving}
        >
          <SaveIcon />
          {saving ? 'Saving…' : 'Save Payment Settings'}
        </button>
      </div>

    </div>
  )
}

export default CenterSettings