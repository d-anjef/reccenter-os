// client/src/features/superadmin/components/PlanChangeModel.jsx
// (keeping your filename with the typo as-is)

import { useState } from 'react'
import { superadminApi } from '../services/superadmin.api'
import { toast } from 'react-hot-toast'

// Defined inline — no external constants file needed
const PLAN_CONFIG = {
  starter: {
    name: 'Starter',
    price: 3000,
    maxFacilities: 3,
    maxStaff: 5,
    analyticsAccess: false,
    customDomain: false,
  },
  pro: {
    name: 'Pro',
    price: 7000,
    maxFacilities: 10,
    maxStaff: 15,
    analyticsAccess: true,
    customDomain: true,
  },
  enterprise: {
    name: 'Enterprise',
    price: 15000,
    maxFacilities: 999,
    maxStaff: 999,
    analyticsAccess: true,
    customDomain: true,
  },
}

export default function PlanChangeModal({ centerId, currentPlan, onClose, onSuccess }) {
  const [selectedPlan, setSelectedPlan] = useState(currentPlan)
  const [loading, setLoading]           = useState(false)

  async function handleSubmit() {
    if (selectedPlan === currentPlan) return onClose()
    setLoading(true)
    try {
      await superadminApi.changePlan(centerId, selectedPlan)
      toast.success(`Plan changed to ${selectedPlan}.`)
      onSuccess()
    } catch {
      toast.error('Failed to change plan.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sa-modal-overlay" onClick={onClose}>
      <div className="sa-modal" onClick={(e) => e.stopPropagation()}>
        <h2>Change Subscription Plan</h2>
        <div className="sa-plan-grid">
          {Object.entries(PLAN_CONFIG).map(([key, plan]) => (
            <div
              key={key}
              className={`sa-plan-card ${selectedPlan === key ? 'selected' : ''}`}
              onClick={() => setSelectedPlan(key)}
            >
              <div className="sa-plan-name">{plan.name}</div>
              <div className="sa-plan-price">
                NPR {plan.price.toLocaleString()}<span>/mo</span>
              </div>
              <ul className="sa-plan-features">
                <li>{plan.maxFacilities} Facilities</li>
                <li>{plan.maxStaff} Staff</li>
                <li>{plan.analyticsAccess ? '✅' : '❌'} Analytics</li>
                <li>{plan.customDomain ? '✅' : '❌'} Custom Domain</li>
              </ul>
            </div>
          ))}
        </div>
        <div className="sa-modal-actions">
          <button className="sa-btn secondary" onClick={onClose}>Cancel</button>
          <button
            className="sa-btn primary"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Confirm Change'}
          </button>
        </div>
      </div>
    </div>
  )
}