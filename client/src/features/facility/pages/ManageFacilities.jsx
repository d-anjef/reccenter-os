
import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../facility.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', gym: '🏋️', swimming: '🏊', cardio: '🏃', zumba: '💃',
}

const ManageFacilities = () => {
  const [facilities, setFacilities] = useState([])
  const [isLoading, setIsLoading]   = useState(true)

  const fetchFacilities = async () => {
    try {
      const response = await axiosInstance.get('/facilities?limit=50')
      setFacilities(response.data?.data?.facilities ?? [])
    } catch {
      setFacilities([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchFacilities() }, [])

  const handleToggle = async (id) => {
    try {
      const response = await axiosInstance.patch('/facilities/' + id + '/toggle')
      toast.success(response.data?.message ?? 'Facility updated')
      fetchFacilities()
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Failed to toggle facility')
    }
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Facilities</h1>
        <button className="btn btn-primary">+ Add Facility</button>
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
                  <span style={{ fontSize: '24px' }}>{FACILITY_ICONS[facility.type] ?? '🏟️'}</span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-text)' }}>{facility.name}</div>
                    <div className="text-xs text-muted" style={{ textTransform: 'uppercase' }}>{facility.type}</div>
                  </div>
                </div>
                <div className="manage-facility-status">
                  <span className={'badge ' + (facility.isActive ? 'badge-success' : 'badge-danger')}>
                    {facility.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="facility-info-grid" style={{ marginBottom: '16px' }}>
                <div className="facility-info-item">
                  <span className="facility-info-label">Capacity</span>
                  <span className="facility-info-value">{facility.capacity}</span>
                </div>
                <div className="facility-info-item">
                  <span className="facility-info-label">Slot</span>
                  <span className="facility-info-value">{facility.slotDurationMinutes ?? 60} min</span>
                </div>
              </div>

              <div className="flex flex-gap-2">
                <button className="btn btn-ghost btn-sm flex-1">Edit</button>
                <button
                  className={'btn btn-sm flex-1 ' + (facility.isActive ? 'btn-danger' : 'btn-primary')}
                  onClick={() => handleToggle(facility._id)}
                >
                  {facility.isActive ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏟️</div>
          <h3 style={{ color: 'var(--color-text)' }}>No facilities yet</h3>
          <p className="text-muted text-sm">Add your first facility to get started.</p>
        </div>
      )}
    </DashboardShell>
  )
}

export default ManageFacilities