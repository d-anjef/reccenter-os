import { useState, useEffect } from 'react'
import DashboardShell           from '../../../components/layout/DashboardShell'
import TrainerEditModal         from '../components/TrainerEditModal'
import AssignFacilityModal      from '../components/AssignFacilityModal'
import toast                    from 'react-hot-toast'
import {
  getTrainersApi,
  deactivateTrainerApi,
} from '../services/trainer.api'
import '../trainer.styles.css'

const FACILITY_FILTERS = [
  { value: '',         label: 'All Trainers' },
  { value: 'futsal',   label: 'Futsal'       },
  { value: 'gym',      label: 'Gym'          },
  { value: 'swimming', label: 'Swimming'     },
  { value: 'cardio',   label: 'Cardio'       },
  { value: 'zumba',    label: 'Zumba'        },
]

const ManageTrainers = () => {
  const [trainers, setTrainers]               = useState([])
  const [isLoading, setIsLoading]             = useState(true)
  const [search, setSearch]                   = useState('')
  const [facilityFilter, setFacilityFilter]   = useState('')

  const [editTarget, setEditTarget]           = useState(null)
  const [assignTarget, setAssignTarget]       = useState(null)

  const fetchTrainers = async () => {
    setIsLoading(true)
    try {
      const params = { limit: 50 }
      if (search)         params.search       = search
      if (facilityFilter) params.facilityType = facilityFilter

      const res  = await getTrainersApi(params)
      const list = res.data?.data?.trainers
                ?? res.data?.data?.data
                ?? res.data?.data
                ?? []
      setTrainers(Array.isArray(list) ? list : [])
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load')
      setTrainers([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchTrainers() }, [facilityFilter])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchTrainers()
  }

  const handleDeactivate = async (id, name) => {
    if (!confirm('Deactivate ' + name + '?')) return
    try {
      await deactivateTrainerApi(id)
      toast.success('Trainer deactivated')
      setTrainers((prev) => prev.filter((t) => t._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed')
    }
  }

  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Trainers</h1>
        <span className="badge badge-info">{trainers.length} trainers</span>
      </div>

      <p className="text-muted mb-4">
        Manage staff who instruct classes or train members 1-on-1.
      </p>

      {/* Search + Filter */}
      <form onSubmit={handleSearch} className="user-search-bar">
        <input
          type="text"
          className="form-input"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <div className="flex flex-gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
        {FACILITY_FILTERS.map((f) => (
          <button
            key={f.value}
            className={'btn btn-sm ' + (facilityFilter === f.value ? 'btn-primary' : 'btn-ghost')}
            onClick={() => setFacilityFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : trainers.length > 0 ? (
        <div className="trainer-grid">
          {trainers.map((trainer) => (
            <div key={trainer._id} className="trainer-card">

              <div className="trainer-card-header">
                <div className="trainer-avatar">
                  {trainer.profilePhoto
                    ? <img src={trainer.profilePhoto} alt={trainer.name} />
                    : getInitials(trainer.name)}
                </div>
                <div className="trainer-info">
                  <h3 className="trainer-name">{trainer.name}</h3>
                  <span className="trainer-role">
                    {trainer.role === 'owner' ? 'Owner' : 'Staff Trainer'}
                  </span>
                </div>
                <span className={'badge ' + (trainer.isActive ? 'badge-success' : 'badge-danger')}>
                  {trainer.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="trainer-details">
                <div className="trainer-detail">
                  <span className="trainer-detail-icon">📧</span>
                  <span className="trainer-detail-value">{trainer.email}</span>
                </div>
                {trainer.phone && (
                  <div className="trainer-detail">
                    <span className="trainer-detail-icon">📞</span>
                    <span className="trainer-detail-value">{trainer.phone}</span>
                  </div>
                )}
              </div>

              <div className="trainer-scope">
                <div className="trainer-scope-label">Specializations</div>
                <div className="trainer-scope-tags">
                  {trainer.facilityScope?.length > 0
                    ? trainer.facilityScope.map((f) => (
                        <span key={f} className="trainer-scope-tag">{f}</span>
                      ))
                    : <span className="text-muted text-sm">All facilities</span>}
                </div>
              </div>

              <div className="trainer-actions">
                <button
                  className="btn btn-ghost btn-sm flex-1"
                  onClick={() => setEditTarget(trainer)}
                >
                  Edit
                </button>
                <button
                  className="btn btn-primary btn-sm flex-1"
                  onClick={() => setAssignTarget(trainer)}
                >
                  Assign
                </button>
                {trainer.isActive && trainer.role === 'staff' && (
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDeactivate(trainer._id, trainer.name)}
                    title="Deactivate"
                  >
                    ✕
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏃</div>
          <h3 style={{ color: 'var(--color-text)' }}>No trainers found</h3>
          <p className="text-muted text-sm">
            {search
              ? 'No trainers match "' + search + '"'
              : 'Staff accounts auto-created when you register your center will appear here.'}
          </p>
        </div>
      )}

      {/* Modals */}
      {editTarget && (
        <TrainerEditModal
          trainer={editTarget}
          onClose={() => setEditTarget(null)}
          onSaved={() => {
            setEditTarget(null)
            fetchTrainers()
          }}
        />
      )}

      {assignTarget && (
        <AssignFacilityModal
          trainer={assignTarget}
          onClose={() => setAssignTarget(null)}
          onSaved={() => {
            setAssignTarget(null)
            fetchTrainers()
          }}
        />
      )}
    </DashboardShell>
  )
}

export default ManageTrainers