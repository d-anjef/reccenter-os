import { useState, useEffect } from 'react'
import toast                   from 'react-hot-toast'
import {
  assignTrainerApi,
  getFacilitiesForAssignmentApi,
} from '../services/trainer.api'
import { CloseIcon, AssignIcon } from './TrainerIcons'

// ─── Facility Icon Map ────────────────────────────────────────────────────────

const FutsalSVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9.5" />
    <path d="M12 2.5c0 4-4 7-4 7s4 3 4 7M12 2.5c0 4 4 7 4 7s-4 3-4 7" />
    <path d="M2.5 12h19" />
  </svg>
)

const GymSVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2.5" y="9" width="3" height="6" rx="1" />
    <rect x="18.5" y="9" width="3" height="6" rx="1" />
    <rect x="5.5" y="7" width="2.5" height="10" rx="1" />
    <rect x="16" y="7" width="2.5" height="10" rx="1" />
    <path d="M8 12h8" strokeWidth="2.5" />
  </svg>
)

const SwimmingSVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="6" r="1.5" />
    <path d="M5 18c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0" />
    <path d="M5 14c1.5-2 3-2 4.5 0s3 2 4.5 0 3-2 4.5 0" />
    <path d="M15.5 10l-5-4L8 10M8 10v4" />
  </svg>
)

const CardioSVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="2,12 6,12 8,6 10,18 13,9 15,12 18,12 22,12" />
  </svg>
)

const ZumbaSVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="5" r="1.5" />
    <path d="M8 9c0-2 1.5-3 4-3s4 1 4 3l-2 4-2 1-2-1z" />
    <path d="M10 13l-3 6M14 13l3 6M10 19h4" />
  </svg>
)

const DefaultFacilitySVG = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 21V9l9-6 9 6v12" />
    <rect x="9" y="14" width="6" height="7" />
  </svg>
)

const FACILITY_ICON_MAP = {
  futsal  : FutsalSVG,
  gym     : GymSVG,
  swimming: SwimmingSVG,
  cardio  : CardioSVG,
  zumba   : ZumbaSVG,
}

const FACILITY_TYPE_COLOR = {
  futsal  : { bg: '#f5f5f5',               color: '#0a0a0a', border: '#d1d1d1' },
  gym     : { bg: '#f0fdf4',               color: '#16a34a', border: '#bbf7d0' },
  swimming: { bg: '#eff6ff',               color: '#2563eb', border: '#bfdbfe' },
  cardio  : { bg: '#fffbeb',               color: '#d97706', border: '#fde68a' },
  zumba   : { bg: '#faf5ff',               color: '#9333ea', border: '#e9d5ff' },
}

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const FacilitySkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {[0,1,2,3].map((i) => (
      <div
        key={i}
        className="tr-skeleton"
        style={{ height: 64, borderRadius: 10, animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)

// ─── Facility Row ─────────────────────────────────────────────────────────────

const FacilityRow = ({ facility, isSelected, onSelect }) => {
  const Icon    = FACILITY_ICON_MAP[facility.type] ?? DefaultFacilitySVG
  const colors  = FACILITY_TYPE_COLOR[facility.type] ?? {
    bg: '#f5f5f5', color: '#737373', border: '#e8e8e8',
  }

  return (
    <div
      className={`tr-assign-row${isSelected ? ' selected' : ''}`}
      onClick={() => onSelect(facility._id)}
      role="radio"
      aria-checked={isSelected}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(facility._id)}
    >
      {/* Facility icon */}
      <div
        className="tr-assign-row-icon"
        style={{
          background: colors.bg,
          border    : `1px solid ${colors.border}`,
          color     : colors.color,
        }}
      >
        <Icon />
      </div>

      {/* Info */}
      <div className="tr-assign-row-info">
        <div className="tr-assign-row-name">{facility.name}</div>
        <div className="tr-assign-row-meta">
          <span
            className="tr-assign-type-pill"
            style={{
              background: colors.bg,
              color     : colors.color,
              border    : `1px solid ${colors.border}`,
            }}
          >
            {facility.type}
          </span>
          {facility.capacity && (
            <span className="tr-assign-row-cap">
              {facility.capacity} capacity
            </span>
          )}
          {!facility.isActive && (
            <span className="tr-assign-row-inactive">Inactive</span>
          )}
        </div>
      </div>

      {/* Radio indicator */}
      <div className={`tr-assign-radio${isSelected ? ' checked' : ''}`} />
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const AssignFacilityModal = ({ trainer, onClose, onSaved }) => {
  const [facilities, setFacilities] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [isLoading, setIsLoading]   = useState(true)
  const [saving, setSaving]         = useState(false)

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Load facilities
  useEffect(() => {
    const load = async () => {
      try {
        const res  = await getFacilitiesForAssignmentApi()
        const list = res.data?.data?.facilities
                  ?? res.data?.data?.data
                  ?? res.data?.data
                  ?? []
        setFacilities(Array.isArray(list) ? list : [])
      } catch {
        toast.error('Failed to load facilities')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedId) {
      toast.error('Please select a facility')
      return
    }
    setSaving(true)
    try {
      await assignTrainerApi(trainer._id, selectedId)
      toast.success(`${trainer.name} assigned successfully`)
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Assignment failed')
    } finally {
      setSaving(false)
    }
  }

  const selectedFacility = facilities.find((f) => f._id === selectedId)

  return (
    <div
      className="tr-modal-overlay"
      onClick={onClose}
    >
      <div
        className="tr-modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="tr-modal-handle" />

        {/* ── Header ── */}
        <div className="tr-modal-header">
          <div className="tr-modal-header-left">
            <div className="tr-modal-trainer-identity">
              <div className="tr-modal-avatar">
                {trainer.profilePhoto
                  ? <img src={trainer.profilePhoto} alt={trainer.name} />
                  : getInitials(trainer.name)
                }
              </div>
              <div>
                <div className="tr-modal-title">Assign to Facility</div>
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
        <div className="tr-modal-body">

          {isLoading ? (
            <FacilitySkeleton />
          ) : facilities.length === 0 ? (
            <div style={{
              display       : 'flex',
              flexDirection : 'column',
              alignItems    : 'center',
              justifyContent: 'center',
              padding       : '40px 20px',
              textAlign     : 'center',
              gap           : 10,
            }}>
              <div style={{
                width         : 48,
                height        : 48,
                borderRadius  : 12,
                background    : 'var(--tr-bg-raised)',
                border        : '1px solid var(--tr-border)',
                display       : 'flex',
                alignItems    : 'center',
                justifyContent: 'center',
              }}>
                <DefaultFacilitySVG />
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--tr-text-2)' }}>
                No facilities yet
              </div>
              <div style={{ fontSize: 13, color: 'var(--tr-text-4)', maxWidth: 240 }}>
                Create a facility first before assigning a trainer.
              </div>
            </div>
          ) : (
            <>
              <div className="tr-form-section">
                <span className="tr-section-label">
                  Select Facility
                  <span style={{
                    marginLeft  : 8,
                    fontSize    : 11,
                    fontWeight  : 400,
                    color       : 'var(--tr-text-4)',
                    letterSpacing: 0,
                    textTransform: 'none',
                  }}>
                    {facilities.length} available
                  </span>
                </span>

                {/* Facility list */}
                <div className="tr-assign-list">
                  {facilities.map((facility) => (
                    <FacilityRow
                      key={facility._id}
                      facility={facility}
                      isSelected={selectedId === facility._id}
                      onSelect={setSelectedId}
                    />
                  ))}
                </div>
              </div>

              {/* Selected summary */}
              {selectedFacility && (
                <div className="tr-assign-summary">
                  <AssignIcon />
                  <span>
                    <strong>{trainer.name}</strong>
                    {' '}will be set as instructor for{' '}
                    <strong>{selectedFacility.name}</strong>
                  </span>
                </div>
              )}
            </>
          )}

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
            type="button"
            className="tr-btn tr-btn-primary"
            onClick={handleSubmit}
            disabled={saving || !selectedId || isLoading}
            style={{ minWidth: 120 }}
          >
            {saving ? 'Assigning…' : 'Assign Trainer'}
          </button>
        </div>

      </div>
    </div>
  )
}

export default AssignFacilityModal