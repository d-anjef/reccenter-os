import { useState, useEffect, useCallback } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell.jsx'
import PlanFormModal  from '../components/PlanFormModal.jsx'
import toast          from 'react-hot-toast'
import {
  getPlansApi,
  deactivatePlanApi,
} from '../services/membership.api.js'
import {
  PlusIcon, EditIcon, BanIcon, TagIcon,
  getFacilityIcon,
} from '../components/MembershipIcons.jsx'
import '../membership.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtPrice = (n) =>
  `Rs ${(n ?? 0).toLocaleString('en-IN')}`

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const TableSkeleton = () => (
  <div className="mem-table-wrap">
    {[0,1,2,3].map((i) => (
      <div
        key={i}
        className="mem-skel-row"
        style={{ animationDelay: `${i * 60}ms` }}
      >
        <div className="mem-skel-cell" style={{ width: 140 }} />
        <div className="mem-skel-cell" style={{ width: 70  }} />
        <div className="mem-skel-cell" style={{ width: 80  }} />
        <div className="mem-skel-cell" style={{ width: 120 }} />
        <div className="mem-skel-cell" style={{ width: 60  }} />
        <div className="mem-skel-cell" style={{ width: 100 }} />
      </div>
    ))}
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const ManagePlans = () => {
  const [plans,      setPlans]      = useState([])
  const [isLoading,  setIsLoading]  = useState(true)
  const [modalOpen,  setModalOpen]  = useState(false)
  const [editTarget, setEditTarget] = useState(null)

  const fetchPlans = useCallback(async () => {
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
  }, [])

  useEffect(() => { fetchPlans() }, [fetchPlans])

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate "${name}"?`)) return
    try {
      await deactivatePlanApi(id)
      toast.success('Plan deactivated')
      fetchPlans()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to deactivate')
    }
  }

  const openCreate = () => { setEditTarget(null); setModalOpen(true)  }
  const openEdit   = (p) => { setEditTarget(p);   setModalOpen(true)  }
  const closeModal = ()  => { setModalOpen(false); setEditTarget(null) }
  const handleSaved = () => { closeModal(); fetchPlans() }

  const activeCount   = plans.filter((p) => p.isActive).length
  const inactiveCount = plans.length - activeCount

  return (
    <DashboardShell>
      <div className="mem-root">
        <div className="mem-page">

          {/* ── Header ── */}
          <div className="mem-header">
            <div className="mem-header-left">
              <span className="mem-eyebrow">Management</span>
              <h1 className="mem-title">Membership Plans</h1>
              {!isLoading && plans.length > 0 && (
                <p className="mem-subtitle">
                  {activeCount} active · {inactiveCount} inactive
                </p>
              )}
            </div>
            <button className="mem-btn mem-btn-primary" onClick={openCreate}>
              <PlusIcon />
              Create Plan
            </button>
          </div>

          {/* ── Table / Skeleton / Empty ── */}
          {isLoading ? (
            <TableSkeleton />
          ) : plans.length > 0 ? (
            <div className="mem-table-wrap">
              <div style={{ overflowX: 'auto' }}>
                <table className="mem-table">
                  <thead>
                    <tr>
                      <th>Plan</th>
                      <th>Type</th>
                      <th>Price</th>
                      <th>Facilities</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {plans.map((plan, i) => (
                      <tr
                        key={plan._id}
                        style={{ animationDelay: `${Math.min(i * 30, 200)}ms` }}
                      >
                        {/* Plan name + desc */}
                        <td>
                          <div className="mem-plan-name">{plan.name}</div>
                          {plan.description && (
                            <div className="mem-plan-desc">{plan.description}</div>
                          )}
                        </td>

                        {/* Type */}
                        <td>
                          <span className="mem-plan-type-pill">
                            {plan.planType}
                          </span>
                        </td>

                        {/* Price */}
                        <td>
                          <span className="mem-price">
                            {fmtPrice(plan.price)}
                          </span>
                        </td>

                        {/* Facilities */}
                        <td>
                          <div className="mem-tags-wrap">
                            {plan.facilityTypes?.map((t) => (
                              <span key={t} className="mem-facility-tag">{t}</span>
                            ))}
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`mem-status ${plan.isActive ? 'mem-st-on' : 'mem-st-off'}`}>
                            {plan.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="mem-table-actions">
                            <button
                              className="mem-btn mem-btn-ghost mem-btn-sm"
                              onClick={() => openEdit(plan)}
                            >
                              <EditIcon />
                              Edit
                            </button>
                            {plan.isActive && (
                              <button
                                className="mem-btn mem-btn-danger mem-btn-sm"
                                onClick={() => handleDeactivate(plan._id, plan.name)}
                              >
                                <BanIcon />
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
            <div className="mem-empty">
              <div className="mem-empty-icon"><TagIcon /></div>
              <div className="mem-empty-title">No plans yet</div>
              <div className="mem-empty-desc">
                Create your first membership plan to start selling access to your facilities.
              </div>
              <button
                className="mem-btn mem-btn-primary"
                onClick={openCreate}
                style={{ marginTop: 12 }}
              >
                <PlusIcon />
                Create Your First Plan
              </button>
            </div>
          )}

        </div>
      </div>

      {/* ── Modal ── */}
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