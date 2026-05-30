import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../membership.styles.css'

const ManagePlans = () => {
  const [plans, setPlans]         = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchPlans = async () => {
    try {
      const response = await axiosInstance.get('/memberships/plans?includeInactive=true')
      setPlans(response.data?.data?.plans ?? [])
    } catch {
      setPlans([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchPlans() }, [])

  const handleDeactivate = async (id) => {
    try {
      await axiosInstance.patch('/memberships/plans/' + id + '/deactivate')
      toast.success('Plan deactivated')
      fetchPlans()
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Failed to deactivate')
    }
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Plans</h1>
        <button className="btn btn-primary">+ Create Plan</button>
      </div>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : plans.length > 0 ? (
        <div className="card">
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Plan Name</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Facilities</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan._id}>
                    <td><strong>{plan.name}</strong></td>
                    <td style={{ textTransform: 'capitalize' }}>{plan.planType}</td>
                    <td>Rs. {plan.price?.toLocaleString()}</td>
                    <td>
                      <div className="flex flex-gap-2" style={{ flexWrap: 'wrap' }}>
                        {plan.facilityTypes?.map((t) => (
                          <span key={t} className="plan-facility-tag">{t}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span className={'badge ' + (plan.isActive ? 'badge-success' : 'badge-danger')}>
                        {plan.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-gap-2">
                        <button className="btn btn-ghost btn-sm">Edit</button>
                        {plan.isActive && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeactivate(plan._id)}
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
          <div className="empty-state-icon">🏷️</div>
          <h3 style={{ color: 'var(--color-text)' }}>No plans created</h3>
          <p className="text-muted text-sm">Create your first membership plan.</p>
        </div>
      )}
    </DashboardShell>
  )
}

export default ManagePlans