import { useState, useEffect } from 'react'
import toast                   from 'react-hot-toast'
import { updateTrainerApi }    from '../services/trainer.api'
import {
  CloseIcon,
  FutsalIcon, GymIcon, UsersIcon, TrainerIcon,
  PhoneIcon, SaveIcon,
} from './TrainerIcons'

// ─── Facility Config ──────────────────────────────────────────────────────────

// Re-use SVG icons — no emoji
const SwimmingIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="6" r="1.5" />
    <path d="M5 18c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0" />
    <path d="M5 14c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0" />
    <path d="M15.5 10l-5-4L8 10" />
    <path d="M8 10v4" />
  </svg>
)

const CardioIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2,12 6,12 8,6 10,18 13,9 15,12 18,12 22,12" />
  </svg>
)

const ZumbaIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="1.5" />
    <path d="M8 9c0-2 1.5-3 4-3s4 1 4 3l-2 4-2 1-2-1z" />
    <path d="M10 13l-3 6M14 13l3 6M10 19h4" />
  </svg>
)

const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
  </svg>
)

const FACILITIES = [
  { id: 'futsal',   label: 'Futsal',   Icon: FutsalIcon   },
  { id: 'gym',      label: 'Gym',      Icon: GymIcon      },
  { id: 'swimming', label: 'Swimming', Icon: SwimmingIcon },
  { id: 'cardio',   label: 'Cardio',   Icon: CardioIcon   },
  { id: 'zumba',    label: 'Zumba',    Icon: ZumbaIcon    },
]

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Component ────────────────────────────────────────────────────────────────

const TrainerEditModal = ({ trainer, onClose, onSaved }) => {
  const [form, setForm] = useState({
    name         : trainer.name          ?? '',
    phone        : trainer.phone         ?? '',
    bio          : trainer.bio           ?? '',
    facilityScope: trainer.facilityScope ?? [],
  })
  const [saving, setSaving] = useState(false)

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const toggleFacility = (id) => {
    setForm((prev) => ({
      ...prev,
      facilityScope: prev.facilityScope.includes(id)
        ? prev.facilityScope.filter((f) => f !== id)
        : [...prev.facilityScope, id],
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error('Name is required')
      return
    }
    setSaving(true)
    try {
      await updateTrainerApi(trainer._id, form)
      toast.success('Trainer updated')
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="tr-modal-overlay"
      onClick={onClose}
    >
      <div
        className="tr-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle — mobile */}
        <div className="tr-modal-handle" />

        {/* ── Header ── */}
        <div className="tr-modal-header">
          <div className="tr-modal-header-left">

            {/* Trainer identity in header */}
            <div className="tr-modal-trainer-identity">
              <div className="tr-modal-avatar">
                {trainer.profilePhoto
                  ? <img src={trainer.profilePhoto} alt={trainer.name} />
                  : getInitials(trainer.name)
                }
              </div>
              <div>
                <div className="tr-modal-title">Edit Trainer</div>
                <div className="tr-modal-subtitle">{trainer.name}</div>
              </div>
            </div>

          </div>
          <button
            className="tr-modal-close"
            onClick={onClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Body ── */}
        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="tr-modal-body">

            {/* ── Basic Info ── */}
            <div className="tr-form-section">
              <span className="tr-section-label">Basic Information</span>

              <div className="tr-field">
                <label className="tr-field-label">
                  <UserIcon />
                  Full Name
                  <span className="tr-field-required">*</span>
                </label>
                <input
                  type="text"
                  className="tr-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Trainer's full name"
                  required
                  autoFocus
                />
              </div>

              <div className="tr-field">
                <label className="tr-field-label">
                  <PhoneIcon />
                  Phone Number
                  <span className="tr-field-optional">Optional</span>
                </label>
                <input
                  type="tel"
                  className="tr-input"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+977 98XXXXXXXX"
                />
              </div>

              <div className="tr-field">
                <label className="tr-field-label">
                  Bio
                  <span className="tr-field-optional">Optional</span>
                </label>
                <textarea
                  className="tr-input tr-textarea"
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Short bio about this trainer…"
                  rows={3}
                  maxLength={500}
                />
                <div className="tr-char-count">
                  {form.bio.length} / 500
                </div>
              </div>
            </div>

            {/* ── Facility Specializations ── */}
            <div className="tr-form-section">
              <span className="tr-section-label">
                Facility Specializations
                <span style={{
                  marginLeft: 8,
                  fontSize: 11,
                  fontWeight: 400,
                  color: 'var(--tr-text-4)',
                  letterSpacing: 0,
                  textTransform: 'none',
                }}>
                  {form.facilityScope.length > 0
                    ? `${form.facilityScope.length} selected`
                    : 'None — covers all'
                  }
                </span>
              </span>

              <div className="tr-facility-picker">
                {FACILITIES.map(({ id, label, Icon }) => {
                  const isSelected = form.facilityScope.includes(id)
                  return (
                    <button
                      key={id}
                      type="button"
                      className={`tr-facility-pick-btn${isSelected ? ' selected' : ''}`}
                      onClick={() => toggleFacility(id)}
                    >
                      <div className="tr-facility-pick-icon">
                        <Icon />
                      </div>
                      <span className="tr-facility-pick-label">{label}</span>
                      {isSelected && (
                        <div className="tr-facility-pick-check" />
                      )}
                    </button>
                  )
                })}
              </div>

              {form.facilityScope.length === 0 && (
                <p className="tr-facility-hint">
                  No specializations selected — trainer covers all facilities.
                </p>
              )}
            </div>

          </div>

          {/* ── Footer ── */}
          <div className="tr-modal-footer">
            <button
              type="button"
              className="tr-btn tr-btn-ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="tr-btn tr-btn-primary"
              disabled={saving}
              style={{ minWidth: 120 }}
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default TrainerEditModal