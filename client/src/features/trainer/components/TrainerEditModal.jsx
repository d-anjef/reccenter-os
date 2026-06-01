import { useState } from 'react'
import toast        from 'react-hot-toast'
import { updateTrainerApi } from '../services/trainer.api'

const FACILITY_TYPES = [
  { id: 'futsal',   icon: '⚽', name: 'Futsal'   },
  { id: 'gym',      icon: '🏋️', name: 'Gym'      },
  { id: 'swimming', icon: '🏊', name: 'Swimming' },
  { id: 'cardio',   icon: '🏃', name: 'Cardio'   },
  { id: 'zumba',    icon: '💃', name: 'Zumba'    },
]

const TrainerEditModal = ({ trainer, onClose, onSaved }) => {
  const [form, setForm] = useState({
    name         : trainer.name  ?? '',
    phone        : trainer.phone ?? '',
    facilityScope: trainer.facilityScope ?? [],
  })
  const [saving, setSaving] = useState(false)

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
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '500px' }}
      >
        <h3 className="modal-title">Edit Trainer</h3>
        <p className="text-sm text-muted mb-4">
          Update name, phone and facility specializations.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Facility Specializations</label>
            <div className="trainer-facility-grid">
              {FACILITY_TYPES.map((f) => (
                <div
                  key={f.id}
                  className={'trainer-facility-pick' + (form.facilityScope.includes(f.id) ? ' selected' : '')}
                  onClick={() => toggleFacility(f.id)}
                >
                  <span style={{ fontSize: '18px' }}>{f.icon}</span>
                  <span>{f.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TrainerEditModal