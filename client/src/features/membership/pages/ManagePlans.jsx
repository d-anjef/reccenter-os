import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell.jsx'
import PlanFormModal           from '../components/PlanFormModal.jsx'
import toast                   from 'react-hot-toast'
import {
  getPlansApi,
  deactivatePlanApi,
} from '../services/membership.api.js'
import '../membership.styles.css'

const ManagePlans = () => {
  const [plans, setPlans]         = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const fetchPlans = async () => {
    try {
      const res  = await getPlansApi({ includeInactive: true })
      const list = res.data?.data?.data
                ?? res.data?.data?.plans
                ?? res.data?.data
                ?? []
      setPlans(Array.isArray(list) ? list : [])
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load plans')
      setPlans([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchPlans() }, [])

  const handleDeactivate = async (id, name) => {
    if (!confirm('Deactivate "' + name + '"?')) return
    try {
      await deactivatePlanApi(id)
      toast.success('Plan deactivated')
      fetchPlans()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to deactivate')
    }
  }

  const openCreate = () => {
    setEditTarget(null)
    setModalOpen(true)
  }

  const openEdit = (plan) => {
    setEditTarget(plan)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditTarget(null)
  }

  const handleSaved = () => {
    closeModal()
    fetchPlans()
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Plans</h1>
        <button className="btn btn-primary" onClick={openCreate}>
          + Create Plan
        </button>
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
                    <td>
                      <strong>{plan.name}</strong>
                      {plan.description && (
                        <div className="text-xs text-muted">{plan.description}</div>
                      )}
                    </td>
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
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEdit(plan)}
                        >
                          Edit
                        </button>
                        {plan.isActive && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeactivate(plan._id, plan.name)}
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
          <p className="text-muted text-sm">
            Create your first membership plan to start selling memberships.
          </p>
          <button className="btn btn-primary mt-4" onClick={openCreate}>
            + Create Your First Plan
          </button>
        </div>
      )}

      {modalOpen && (
        <PlanFormModal
          plan={editTarget}
          onClose={closeModal}
          onSaved={handleSaved}
        />
      )}
    </DashboardShell>
  )
}

export default ManagePlans