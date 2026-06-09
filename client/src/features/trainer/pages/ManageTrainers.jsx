import { useState, useEffect, useCallback, useRef } from 'react'
import DashboardShell      from '../../../components/layout/DashboardShell.jsx'
import TrainerEditModal    from '../components/TrainerEditModal.jsx'
import AssignFacilityModal from '../components/AssignFacilityModal.jsx'
import toast               from 'react-hot-toast'
import {
  getTrainersApi,
  deactivateTrainerApi,
} from '../services/trainer.api.js'
import {
  SearchIcon, CloseIcon, EditIcon, AssignIcon,
  BanIcon, TrainerIcon, MailIcon, PhoneIcon,
  FutsalIcon, GymIcon,
} from '../components/TrainerIcons.jsx'
import '../trainer.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const FACILITY_FILTERS = [
  { value: '',         label: 'All'      },
  { value: 'futsal',   label: 'Futsal'   },
  { value: 'gym',      label: 'Gym'      },
  { value: 'swimming', label: 'Swimming' },
  { value: 'cardio',   label: 'Cardio'   },
  { value: 'zumba',    label: 'Zumba'    },
]

const TAG_CLASS = {
  futsal  : 'tag-futsal',
  gym     : 'tag-gym',
  swimming: 'tag-swimming',
  cardio  : 'tag-cardio',
  zumba   : 'tag-zumba',
}

const SCOPE_CLASS = {
  futsal  : 'scope-futsal',
  gym     : 'scope-gym',
  swimming: 'scope-swimming',
  cardio  : 'scope-cardio',
  zumba   : 'scope-zumba',
}

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

const getPrimaryScope = (scopes = []) =>
  scopes[0] ?? 'mixed'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

const TrainerCardSkeleton = () => (
  <div className="trainer-card" style={{ pointerEvents: 'none' }}>
    <div className="trainer-card-header">
      <div className="tr-skeleton" style={{ width: 48, height: 48, borderRadius: '50%' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div className="tr-skeleton" style={{ width: '65%', height: 14 }} />
        <div className="tr-skeleton" style={{ width: '40%', height: 11 }} />
      </div>
      <div className="tr-skeleton" style={{ width: 60, height: 22, borderRadius: 100 }} />
    </div>
    <div className="trainer-details">
      <div className="tr-skeleton" style={{ width: '90%', height: 11 }} />
      <div className="tr-skeleton" style={{ width: '60%', height: 11 }} />
    </div>
    <div className="trainer-scope-wrap">
      <div className="tr-skeleton" style={{ width: 90, height: 9, marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 5 }}>
        <div className="tr-skeleton" style={{ width: 60, height: 22, borderRadius: 100 }} />
        <div className="tr-skeleton" style={{ width: 50, height: 22, borderRadius: 100 }} />
      </div>
    </div>
    <div className="trainer-actions">
      <div className="tr-skeleton" style={{ flex: 1, height: 32, borderRadius: 8 }} />
      <div className="tr-skeleton" style={{ flex: 1, height: 32, borderRadius: 8 }} />
    </div>
  </div>
)

// ─── Trainer Card ─────────────────────────────────────────────────────────────

const TrainerCard = ({ trainer, onEdit, onAssign, onDeactivate }) => {
  const primaryScope = getPrimaryScope(trainer.facilityScope)
  const scopeCls     = SCOPE_CLASS[primaryScope] ?? ''

  return (
    <div className={`trainer-card ${scopeCls}`}>

      {/* Header */}
      <div className="trainer-card-header">
        <div className="trainer-avatar">
          {trainer.profilePhoto
            ? <img src={trainer.profilePhoto} alt={trainer.name} />
            : getInitials(trainer.name)
          }
        </div>
        <div className="trainer-identity">
          <h3 className="trainer-name">{trainer.name}</h3>
          <span className="trainer-role-label">
            {trainer.role === 'owner' ? 'Owner' : 'Staff Trainer'}
          </span>
        </div>
        <span className={`tr-status ${trainer.isActive ? 'tr-status-active' : 'tr-status-inactive'}`}>
          {trainer.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Contact details */}
      <div className="trainer-details">
        <div className="trainer-detail-row">
          <MailIcon />
          <a href={`mailto:${trainer.email}`}>{trainer.email}</a>
        </div>
        {trainer.phone && (
          <div className="trainer-detail-row">
            <PhoneIcon />
            <a href={`tel:${trainer.phone}`}>{trainer.phone}</a>
          </div>
        )}
      </div>

      {/* Specializations */}
      <div className="trainer-scope-wrap">
        <div className="trainer-scope-label">Specializations</div>
        <div className="trainer-scope-tags">
          {trainer.facilityScope?.length > 0 ? (
            trainer.facilityScope.map((f) => (
              <span
                key={f}
                className={`trainer-scope-tag ${TAG_CLASS[f] ?? ''}`}
              >
                {f}
              </span>
            ))
          ) : (
            <span className="trainer-scope-tag">All facilities</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="trainer-actions">
        <button
          className="tr-btn tr-btn-ghost"
          onClick={() => onEdit(trainer)}
        >
          <EditIcon />
          Edit
        </button>
        <button
          className="tr-btn tr-btn-primary"
          onClick={() => onAssign(trainer)}
        >
          <AssignIcon />
          Assign
        </button>
        {trainer.isActive && trainer.role === 'staff' && (
          <button
            className="tr-btn tr-btn-danger icon-only"
            onClick={() => onDeactivate(trainer._id, trainer.name)}
            title="Deactivate trainer"
          >
            <BanIcon />
          </button>
        )}
      </div>

    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const ManageTrainers = () => {
  const [trainers, setTrainers]         = useState([])
  const [isLoading, setIsLoading]       = useState(true)
  const [search, setSearch]             = useState('')
  const [facilityFilter, setFacility]   = useState('')
  const [editTarget, setEditTarget]     = useState(null)
  const [assignTarget, setAssignTarget] = useState(null)
  const searchRef                       = useRef(null)

  const fetchTrainers = useCallback(async (searchVal) => {
    setIsLoading(true)
    try {
      const params = {}
      if (searchVal)    params.search       = searchVal
      if (facilityFilter) params.facilityType = facilityFilter

      const res  = await getTrainersApi(params)
      const list = res.data?.data?.data ?? res.data?.data ?? []
      setTrainers(Array.isArray(list) ? list : [])
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load trainers')
      setTrainers([])
    } finally {
      setIsLoading(false)
    }
  }, [facilityFilter])

  // Re-fetch on filter change
  useEffect(() => { fetchTrainers(search) }, [facilityFilter])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => fetchTrainers(search), 400)
    return () => clearTimeout(t)
  }, [search])

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}?`)) return
    try {
      await deactivateTrainerApi(id)
      toast.success('Trainer deactivated')
      setTrainers((prev) => prev.filter((t) => t._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed')
    }
  }

  const clearSearch = () => {
    setSearch('')
    searchRef.current?.focus()
  }

  const activeCount = trainers.filter((t) => t.isActive).length

  return (
    <DashboardShell>
      <div className="tr-root">
        <div className="tr-page">

          {/* ── Header ── */}
          <div className="tr-header">
            <div className="tr-header-left">
              <span className="tr-eyebrow">Management</span>
              <h1 className="tr-title">Trainers & Staff</h1>
              {!isLoading && (
                <p className="tr-subtitle">
                  {activeCount} active · {trainers.length - activeCount} inactive
                </p>
              )}
            </div>
          </div>

          {/* ── Search ── */}
          <div className="tr-search-row">
            <div className="tr-search-wrap">
              <span className="tr-search-icon"><SearchIcon /></span>
              <input
                ref={searchRef}
                type="text"
                className="tr-search-input"
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="tr-search-clear" onClick={clearSearch} type="button">
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          {/* ── Filters ── */}
          <div className="tr-filter-bar">
            {FACILITY_FILTERS.map((f) => (
              <button
                key={f.value}
                className={`tr-filter-btn${facilityFilter === f.value ? ' active' : ''}`}
                onClick={() => setFacility(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Grid ── */}
          {isLoading ? (
            <div className="trainer-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <TrainerCardSkeleton key={i} />
              ))}
            </div>
          ) : trainers.length > 0 ? (
            <div className="trainer-grid">
              {trainers.map((trainer) => (
                <TrainerCard
                  key={trainer._id}
                  trainer={trainer}
                  onEdit={setEditTarget}
                  onAssign={setAssignTarget}
                  onDeactivate={handleDeactivate}
                />
              ))}
            </div>
          ) : (
            <div className="tr-empty">
              <div className="tr-empty-icon"><TrainerIcon /></div>
              <div className="tr-empty-title">No trainers found</div>
              <div className="tr-empty-desc">
                {search
                  ? `No results for "${search}". Try a different search.`
                  : 'Staff accounts will appear here once created.'
                }
              </div>
              {(search || facilityFilter) && (
                <button
                  className="tr-btn tr-btn-ghost"
                  onClick={() => { setSearch(''); setFacility('') }}
                  style={{ marginTop: 12, height: 34 }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

        </div>
      </div>

      {/* ── Modals ── */}
      {editTarget && (
        <TrainerEditModal
          trainer={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={() => { setEditTarget(null); fetchTrainers(search) }}
        />
      )}

      {assignTarget && (
        <AssignFacilityModal
          trainer={assignTarget}
          onClose={() => setAssignTarget(null)}
          onSaved={() => { setAssignTarget(null); fetchTrainers(search) }}
        />
      )}
    </DashboardShell>
  )
}

export default ManageTrainers