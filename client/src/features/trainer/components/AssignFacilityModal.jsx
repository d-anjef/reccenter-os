import { useState, useEffect } from 'react'
import toast                   from 'react-hot-toast'
import {
  assignTrainerApi,
  getFacilitiesForAssignmentApi,
} from '../services/trainer.api'

const AssignFacilityModal = ({ trainer, onClose, onSaved }) => {
  const [facilities, setFacilities]       = useState([])
  const [selectedId, setSelectedId]       = useState('')
  const [isLoading, setIsLoading]         = useState(true)
  const [saving, setSaving]               = useState(false)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res  = await getFacilitiesForAssignmentApi()
        const list = res.data?.data?.facilities
                  ?? res.data?.data?.data
                  ?? res.data?.data
                  ?? []
        setFacilities(Array.isArray(list) ? list : [])
      } catch (err) {
        toast.error('Failed to load facilities')
      } finally {
        setIsLoading(false)
      }
    }
    fetch()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedId) {
      toast.error('Select a facility')
      return
    }

    setSaving(true)
    try {
      await assignTrainerApi(trainer._id, selectedId)
      toast.success('Facility assigned')
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Assignment failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '500px' }}
      >
        <h3 className="modal-title">Assign to Facility</h3>
        <p className="text-sm text-muted mb-4">
          Set <strong>{trainer.name}</strong> as the default instructor for a facility.
        </p>

        {isLoading ? (
          <div className="flex-center p-8">
            <div className="spinner spinner-primary" style={{ width: 24, height: 24 }} />
          </div>
        ) : facilities.length === 0 ? (
          <div className="empty-state">
            <p>No facilities available. Create one first.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Select Facility</label>
              <select
                className="form-input"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                required
              >
                <option value="">— Choose a facility —</option>
                {facilities.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name} ({f.type})
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Assigning...' : 'Assign'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default AssignFacilityModal