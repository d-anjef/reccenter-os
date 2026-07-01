import { useState, useEffect, useCallback } from 'react'
import DashboardShell    from '../../../components/layout/DashboardShell.jsx'
import FacilityFormModal from '../components/FacilityFormModal.jsx'
import toast             from 'react-hot-toast'
import {
  getFacilitiesApi,
  toggleFacilityApi,
  deleteFacilityApi,
} from '../services/facility.api.js'
import {
  getFacilityIcon,
  PlusIcon, EditIcon, TrashIcon,
  CapacityIcon, ClockIcon, PricingIcon,
} from '../components/FacilityIcons.jsx'
import '../facility.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const getFirstPrice = (f) => {
  if (f.pricingTiers?.length)     return `Rs. ${f.pricingTiers[0].price}`
  if (f.dayPassPrice)             return `Rs. ${f.dayPassPrice} / day`
  if (f.ticketPricing?.length)    return `From Rs. ${f.ticketPricing[0].price}`
  return 'Custom pricing'
}

// ─── Skeleton Card ────────────────────────────────────────────────────────────

const FacilityCardSkeleton = () => (
  <div className="manage-facility-card" style={{ cursor: 'default' }}>
    <div className="manage-facility-card-header">
      <div className="facility-card-identity">
        <div className="f-skeleton" style={{ width: 44, height: 44, borderRadius: 10 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="f-skeleton" style={{ width: 120, height: 14 }} />
          <div className="f-skeleton" style={{ width: 60,  height: 10 }} />
        </div>
      </div>
      <div className="f-skeleton" style={{ width: 64, height: 22, borderRadius: 100 }} />
    </div>
    <div className="facility-metrics-row">
      {[0,1,2,3].map((i) => (
        <div key={i} className="facility-metric-cell">
          <div className="f-skeleton" style={{ width: 48, height: 10, marginBottom: 4 }} />
          <div className="f-skeleton" style={{ width: 72, height: 16 }} />
        </div>
      ))}
    </div>
    <div className="facility-card-actions">
      <div className="f-skeleton" style={{ flex: 1, height: 32, borderRadius: 7 }} />
      <div className="f-skeleton" style={{ flex: 1, height: 32, borderRadius: 7 }} />
      <div className="f-skeleton" style={{ width: 32,  height: 32, borderRadius: 7 }} />
    </div>
  </div>
)

// ─── Facility Card ────────────────────────────────────────────────────────────

const FacilityCard = ({ facility, onEdit, onToggle, onDelete }) => {
  const Icon  = getFacilityIcon(facility.type)
  const price = getFirstPrice(facility)

  return (
    <div className="manage-facility-card">
      {/* Header */}
      <div className="manage-facility-card-header">
        <div className="facility-card-identity">
          <div className="facility-type-icon-wrap">
            <Icon />
          </div>
          <div className="facility-card-name-group">
  <span className="facility-card-name">{facility.name}</span>
  <span className="facility-card-type">
  {facility.type === 'futsal' ? 'Court' : facility.type}
  {facility.sport && ` · ${facility.sport}`}
  {facility.sides?.length > 0 && ` · ${facility.sides.length} sides`}
</span>
</div>
        </div>
        <span className={`f-status-badge ${facility.isActive ? 'f-status-active' : 'f-status-inactive'}`}>
          {facility.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>

      {/* Metrics */}
      <div className="facility-metrics-row">
        <div className="facility-metric-cell">
          <span className="facility-metric-label">Capacity</span>
          <span className="facility-metric-value">{facility.capacity}</span>
        </div>
        <div className="facility-metric-cell">
          <span className="facility-metric-label">Slot</span>
          <span className="facility-metric-value">
            {facility.slotDurationMinutes ?? 60}m
          </span>
        </div>
        <div className="facility-metric-cell">
          <span className="facility-metric-label">Advance</span>
          <span className="facility-metric-value">
            {facility.advanceBookingDays ?? 7}d
          </span>
        </div>
        <div className="facility-metric-cell">
          <span className="facility-metric-label">Price</span>
          <span className="facility-metric-value" style={{ fontSize: 13 }}>
            {price}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="facility-card-actions">
        <button
          className="f-btn f-btn-ghost"
          onClick={() => onEdit(facility)}
          style={{ flex: 1 }}
        >
          <EditIcon />
          Edit
        </button>

        <button
          className={`f-btn ${facility.isActive ? 'f-btn-disable' : 'f-btn-enable'}`}
          onClick={() => onToggle(facility._id)}
        >
          {facility.isActive ? 'Disable' : 'Enable'}
        </button>

        <button
          className="f-btn f-btn-danger f-btn-icon"
          onClick={() => onDelete(facility._id, facility.name)}
          title="Delete facility"
        >
          <TrashIcon />
        </button>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const ManageFacilities = () => {
  const [facilities, setFacilities] = useState([])
  const [isLoading, setIsLoading]   = useState(true)
  const [modalOpen, setModalOpen]   = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const fetchFacilities = useCallback(async () => {
    try {
      const res  = await getFacilitiesApi({ limit: 50, showInactive: 'true' })
      const list = res.data?.data?.facilities ?? []
      setFacilities(Array.isArray(list) ? list : [])
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load facilities')
      setFacilities([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchFacilities() }, [fetchFacilities])

  const handleToggle = async (id) => {
    try {
      const res = await toggleFacilityApi(id)
      toast.success(res.data?.message ?? 'Facility updated')
      fetchFacilities()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Toggle failed')
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return
    try {
      await deleteFacilityApi(id)
      toast.success('Facility deleted')
      fetchFacilities()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to delete')
    }
  }

  const openCreate = () => { setEditTarget(null); setModalOpen(true) }
  const openEdit   = (f) => { setEditTarget(f);   setModalOpen(true) }
  const closeModal = ()  => { setModalOpen(false); setEditTarget(null) }
  const handleSaved = () => { closeModal(); fetchFacilities() }

  const activeCount   = facilities.filter((f) => f.isActive).length
  const inactiveCount = facilities.length - activeCount

  return (
    <DashboardShell>
      <div style={{ padding: '32px', maxWidth: 1400, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div className="facility-page-header">
          <div className="facility-page-title-group">
            <span className="facility-page-eyebrow">Management</span>
            <h1 className="facility-page-title">Facilities</h1>
            {!isLoading && facilities.length > 0 && (
              <p className="facility-page-subtitle">
                {activeCount} active · {inactiveCount} inactive
              </p>
            )}
          </div>
          <button className="f-btn f-btn-primary" onClick={openCreate}
            style={{ height: 40, padding: '0 18px', fontSize: 13, gap: 6 }}>
            <PlusIcon />
            Add Facility
          </button>
        </div>

        {/* ── Grid ── */}
        {isLoading ? (
          <div className="manage-facility-grid">
            {Array.from({ length: 4 }).map((_, i) => (
              <FacilityCardSkeleton key={i} />
            ))}
          </div>
        ) : facilities.length > 0 ? (
          <div className="manage-facility-grid">
            {facilities.map((facility) => (
              <FacilityCard
                key={facility._id}
                facility={facility}
                onEdit={openEdit}
                onToggle={handleToggle}
                onDelete={handleDelete}
              />
            ))}

            {/* Add card placeholder */}
            <button
              className="manage-facility-add-card"
              onClick={openCreate}
            >
              <div className="manage-facility-add-icon">
                <PlusIcon />
              </div>
              <span className="manage-facility-add-text">Add New Facility</span>
            </button>
          </div>
        ) : (
          <div className="f-empty-state">
            <div className="f-empty-icon">
              <CapacityIcon />
            </div>
            <div className="f-empty-title">No facilities yet</div>
            <div className="f-empty-desc">
              Add your first facility to start accepting bookings from members.
            </div>
            <button
              className="f-btn f-btn-primary"
              onClick={openCreate}
              style={{ marginTop: 16, height: 40, padding: '0 20px' }}
            >
              <PlusIcon />
              Add Your First Facility
            </button>
          </div>
        )}
      </div>

      {/* ── Modal ── */}
      {modalOpen && (
        <FacilityFormModal
          facility={editTarget}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}
    </DashboardShell>
  )
}

export default ManageFacilities