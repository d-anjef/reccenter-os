import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'

const ManageTrainers = () => {
  const [trainers, setTrainers]   = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchTrainers = async () => {
      try {
        const response = await axiosInstance.get('/trainers?limit=50')
        setTrainers(response.data?.data?.trainers ?? [])
      } catch {
        setTrainers([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchTrainers()
  }, [])

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this trainer?')) return
    try {
      await axiosInstance.patch('/trainers/' + id + '/deactivate')
      toast.success('Trainer deactivated')
      setTrainers((prev) => prev.filter((t) => t._id !== id))
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Failed')
    }
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Trainers</h1>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : trainers.length > 0 ? (
        <div className="card">
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Facility Scope</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {trainers.map((trainer) => (
                  <tr key={trainer._id}>
                    <td><strong>{trainer.name}</strong></td>
                    <td className="text-sm">{trainer.email}</td>
                    <td>
                      <div className="flex flex-gap-2" style={{ flexWrap: 'wrap' }}>
                        {trainer.facilityScope?.map((f) => (
                          <span key={f} className="plan-facility-tag">{f}</span>
                        ))}
                        {(!trainer.facilityScope || trainer.facilityScope.length === 0) && (
                          <span className="text-muted text-sm">All</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <span className={'badge ' + (trainer.isActive ? 'badge-success' : 'badge-danger')}>
                        {trainer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-gap-2">
                        <button className="btn btn-ghost btn-sm">Edit</button>
                        {trainer.isActive && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDeactivate(trainer._id)}
                            style={{ color: 'var(--color-danger)' }}
                          >
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">🏃</div>
          <h3 style={{ color: 'var(--color-text)' }}>No trainers found</h3>
          <p className="text-muted text-sm">Staff with trainer roles will appear here.</p>
        </div>
      )}
    </DashboardShell>
  )
}

export default ManageTrainers