// client/src/features/superadmin/components/RejectReasonModal.jsx

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { adminUpgradeApi } from '../services/upgradeRequest.api'

const QUICK_REASONS = [
  'Payment amount does not match the requested plan price',
  'Transaction ID could not be verified',
  'Payment proof is unclear or invalid',
  'Duplicate or fraudulent payment detected',
  'Payment was reversed or refunded',
]

export default function RejectReasonModal({ request, onClose, onSuccess }) {
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (reason.trim().length < 5) {
      toast.error('Please provide a reason (min 5 characters)')
      return
    }
    setLoading(true)
    try {
      await adminUpgradeApi.reject(request._id, reason.trim())
      toast.success('Request rejected — owner notified')
      onSuccess()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reject')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ur-modal-overlay" onClick={onClose}>
      <div className="ur-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ur-modal-header">
          <h2>Reject Upgrade Request</h2>
          <button className="ur-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="ur-modal-body">
          <div className="ur-modal-summary">
            <span>{request.centerId?.name}</span>
            <strong>
              {request.currentPlan} → {request.requestedPlan}
            </strong>
          </div>

          <label className="ur-modal-label">Quick reasons:</label>
          <div className="ur-quick-reasons">
            {QUICK_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                className="ur-quick-reason"
                onClick={() => setReason(r)}
              >
                {r}
              </button>
            ))}
          </div>

          <label className="ur-modal-label">Or write your own:</label>
          <textarea
            className="ur-modal-textarea"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain why this request is being rejected..."
            rows={4}
          />
          <small className="ur-modal-hint">
            The owner will receive this reason via email and in their billing page.
          </small>

          <div className="ur-modal-actions">
            <button
              className="ur-btn ur-btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="ur-btn ur-btn-reject"
              onClick={handleSubmit}
              disabled={loading || reason.trim().length < 5}
            >
              {loading ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}