import { useState, useEffect, useCallback } from 'react'
import { Link }           from 'react-router-dom'
import DashboardShell     from '../../../components/layout/DashboardShell'
import axiosInstance      from '../../../services/axiosInstance'
import {
  SearchIcon, CloseIcon, ArrowRightIcon,
  TrainerIcon, FutsalIcon, GymIcon,
} from '../components/TrainerIcons'
import '../trainer.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const FACILITY_FILTERS = [
  { value: '',         label: 'All Trainers' },
  { value: 'futsal',   label: 'Futsal'       },
  { value: 'gym',      label: 'Gym'          },
  { value: 'swimming', label: 'Swimming'     },
  { value: 'cardio',   label: 'Cardio'       },
  { value: 'zumba',    label: 'Zumba'        },
]

const TAG_CLASS = {
  futsal  : 'tag-futsal',
  gym     : 'tag-gym',
  swimming: 'tag-swimming',
  cardio  : 'tag-cardio',
  zumba   : 'tag-zumba',
}

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const BrowseCardSkeleton = () => (
  <div className="trainer-browse-card" style={{ pointerEvents: 'none' }}>
    <div className="trainer-browse-image">
      <div className="tr-skeleton" style={{ width: '100%', height: '100%', borderRadius: 0 }} />
    </div>
    <div className="trainer-browse-body">
      <div className="tr-skeleton" style={{ width: '70%', height: 16, marginBottom: 6 }} />
      <div className="tr-skeleton" style={{ width: '45%', height: 11, marginBottom: 8 }} />
      <div className="tr-skeleton" style={{ width: '90%', height: 11 }} />
      <div className="tr-skeleton" style={{ width: '75%', height: 11 }} />
      <div style={{ display: 'flex', gap: 5, marginTop: 12, paddingTop: 10, borderTop: '1px solid #f0f0f0' }}>
        <div className="tr-skeleton" style={{ width: 60, height: 20, borderRadius: 100 }} />
        <div className="tr-skeleton" style={{ width: 50, height: 20, borderRadius: 100 }} />
      </div>
    </div>
  </div>
)

// ─── Browse Card ──────────────────────────────────────────────────────────────

const TrainerBrowseCard = ({ trainer }) => (
  <Link
    to={`/member/trainers/${trainer._id}`}
    className="trainer-browse-card"
  >
    {/* Photo / placeholder */}
    <div className="trainer-browse-image">
      {trainer.profilePhoto ? (
        <img src={trainer.profilePhoto} alt={trainer.name} loading="lazy" />
      ) : (
        <div className="trainer-browse-image-placeholder">
          {getInitials(trainer.name)}
        </div>
      )}
    </div>

    {/* Body */}
    <div className="trainer-browse-body">
      <div className="trainer-browse-name">{trainer.name}</div>
      <div className="trainer-browse-role">
        {trainer.role === 'owner' ? 'Head Trainer' : 'Staff Trainer'}
      </div>

      {trainer.bio && (
        <div className="trainer-browse-bio">{trainer.bio}</div>
      )}

      {/* Scope tags */}
      {trainer.facilityScope?.length > 0 && (
        <div className="trainer-browse-tags">
          {trainer.facilityScope.map((f) => (
            <span
              key={f}
              className={`trainer-scope-tag ${TAG_CLASS[f] ?? ''}`}
              style={{ fontSize: 10 }}
            >
              {f}
            </span>
          ))}
        </div>
      )}
    </div>

    {/* Hover CTA */}
    <div className="trainer-browse-cta">
      <span>View Profile</span>
      <ArrowRightIcon />
    </div>
  </Link>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const TrainerList = () => {
  const [trainers, setTrainers]   = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch]       = useState('')
  const [filter, setFilter]       = useState('')

  const fetchTrainers = useCallback(async (searchVal) => {
    setIsLoading(true)
    try {
      const params = { limit: 50 }
      if (searchVal) params.search       = searchVal
      if (filter)    params.facilityType = filter

      const res  = await axiosInstance.get('/trainers', { params })
      const list = res.data?.data?.data ?? res.data?.data ?? []
      setTrainers(Array.isArray(list) ? list : [])
    } catch {
      setTrainers([])
    } finally {
      setIsLoading(false)
    }
  }, [filter])

  // Re-fetch on filter
  useEffect(() => { fetchTrainers(search) }, [filter])

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => fetchTrainers(search), 400)
    return () => clearTimeout(t)
  }, [search])

  const clearSearch = () => setSearch('')

  return (
    <DashboardShell>
      <div className="tr-root">
        <div className="tr-page">

          {/* ── Header ── */}
          <div className="tr-header">
            <div className="tr-header-left">
              <span className="tr-eyebrow">Browse</span>
              <h1 className="tr-title">Our Trainers</h1>
              {!isLoading && (
                <p className="tr-subtitle">
                  {trainers.length} trainer{trainers.length !== 1 ? 's' : ''} available
                </p>
              )}
            </div>
          </div>

          {/* ── Search ── */}
          <div className="tr-search-row">
            <div className="tr-search-wrap">
              <span className="tr-search-icon"><SearchIcon /></span>
              <input
                type="text"
                className="tr-search-input"
                placeholder="Search trainers…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button
                  className="tr-search-clear"
                  onClick={clearSearch}
                  type="button"
                >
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
                className={`tr-filter-btn${filter === f.value ? ' active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Grid ── */}
          {isLoading ? (
            <div className="trainer-list-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <BrowseCardSkeleton key={i} />
              ))}
            </div>
          ) : trainers.length > 0 ? (
            <div className="trainer-list-grid">
              {trainers.map((trainer) => (
                <TrainerBrowseCard key={trainer._id} trainer={trainer} />
              ))}
            </div>
          ) : (
            <div className="tr-empty">
              <div className="tr-empty-icon"><TrainerIcon /></div>
              <div className="tr-empty-title">No trainers found</div>
              <div className="tr-empty-desc">
                {search
                  ? `No trainers match "${search}".`
                  : filter
                  ? `No ${filter} trainers available.`
                  : 'No trainers have been added yet.'
                }
              </div>
              {(search || filter) && (
                <button
                  className="tr-btn tr-btn-ghost"
                  onClick={() => { setSearch(''); setFilter('') }}
                  style={{ marginTop: 12, height: 34 }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default TrainerList