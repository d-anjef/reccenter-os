import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell.jsx'
import FacilityFormModal       from '../components/FacilityFormModal.jsx'
import toast                   from 'react-hot-toast'
import {
  getFacilitiesApi,
  toggleFacilityApi,
  deleteFacilityApi,
} from '../services/facility.api.js'
import '../facility.styles.css'

const FACILITY_ICONS = {
  futsal  : '⚽',
  gym     : '🏋️',
  swimming: '🏊',
  cardio  : '🏃',
  zumba   : '💃',
}

const ManageFacilities = () => {
  const [facilities, setFacilities] = useState([])
  const [isLoading, setIsLoading]   = useState(true)
  const [modalOpen, setModalOpen]   = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const fetchFacilities = async () => {
  try {
    const res = await getFacilitiesApi({ limit: 50, showInactive: 'true' })
    console.log('FULL RESPONSE:', res.data)  // ← debug
    const list = res.data?.data?.facilities ?? []
    console.log('FACILITIES LIST:', list)    // ← debug
    setFacilities(Array.isArray(list) ? list : [])
  } catch (err) {
    toast.error(err.response?.data?.message ?? 'Failed to load facilities')
    setFacilities([])
  } finally {
    setIsLoading(false)
  }
}

  useEffect(() => { fetchFacilities() }, [])

  const handleToggle = async (id) => {
    try {
      const res = await toggleFacilityApi(id)
      toast.success(res.data?.message ?? 'Facility updated')
      fetchFacilities()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to toggle')
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm('Delete "' + name + '"? This cannot be undone.')) return
    try {
      await deleteFacilityApi(id)
      toast.success('Facility deleted')
      fetchFacilities()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to delete')
    }
  }

  const openCreate = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = (facility) => {
    setEditTarget(facility)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditTarget(null)
  }

  const handleSaved = () => {
    closeModal()
    fetchFacilities()
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Facilities</h1>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add Facility
        </button>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : facilities.length > 0 ? (
        <div className="manage-facility-grid">
          {facilities.map((facility) => (
            <div key={facility._id} className="manage-facility-card">
              <div className="manage-facility-card-header">
                <div className="flex items-center" style={{ gap: '10px' }}>
                  <span style={{ fontSize: '24px' }}>
                    {FACILITY_ICONS[facility.type] ?? '🏟️'}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                      {facility.name}
                    </div>
                    <div className="text-xs text-muted" style={{ textTransform: 'uppercase' }}>
                      {facility.type}
                    </div>
                  </div>
                </div>
                <span className={'badge ' + (facility.isActive ? 'badge-success' : 'badge-danger')}>
                  {facility.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="facility-info-grid" style={{ marginBottom: '16px' }}>
                <div className="facility-info-item">
                  <span className="facility-info-label">Capacity</span>
                  <span className="facility-info-value">{facility.capacity}</span>
                </div>
                <div className="facility-info-item">
                  <span className="facility-info-label">Slot</span>
                  <span className="facility-info-value">
                    {facility.slotDurationMinutes ?? 60} min
                  </span>
                </div>
                {facility.dayPassPrice && (
                  <div className="facility-info-item">
                    <span className="facility-info-label">Day Pass</span>
                    <span className="facility-info-value">Rs. {facility.dayPassPrice}</span>
                  </div>
                )}
                {facility.advanceBookingDays && (
                  <div className="facility-info-item">
                    <span className="facility-info-label">Advance</span>
                    <span className="facility-info-value">
                      {facility.advanceBookingDays} days
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-gap-2">
                <button
                  className="btn btn-ghost btn-sm flex-1"
                  onClick={() => openEdit(facility)}
                >
                  Edit
                </button>
                <button
                  className={'btn btn-sm flex-1 ' + (facility.isActive ? 'btn-danger' : 'btn-primary')}
                  onClick={() => handleToggle(facility._id)}
                >
                  {facility.isActive ? 'Disable' : 'Enable'}
                </button>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => handleDelete(facility._id, facility.name)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏟️</div>
          <h3 style={{ color: 'var(--color-text)' }}>No facilities yet</h3>
          <p className="text-muted text-sm">
            Add your first facility to start accepting bookings.
          </p>
          <button className="btn btn-primary mt-4" onClick={openCreate}>
            + Add Your First Facility
          </button>
        </div>
      )}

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