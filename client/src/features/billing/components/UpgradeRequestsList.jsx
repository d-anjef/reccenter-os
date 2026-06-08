// client/src/features/billing/components/UpgradeRequestsList.jsx

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { upgradeRequestApi } from '../services/upgradeRequest.api'

const STATUS_CONFIG = {
  pending:  { color: '#f59e0b', bg: '#fef3c7', label: 'Pending Review' },
  approved: { color: '#22c55e', bg: '#dcfce7', label: 'Approved' },
  rejected: { color: '#ef4444', bg: '#fee2e2', label: 'Rejected' },
}

export default function UpgradeRequestsList({ requests, onRefresh }) {
  const [cancelLoading, setCancelLoading] = useState(null)

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this upgrade request?')) return
    setCancelLoading(id)
    try {
      await upgradeRequestApi.cancelMine(id)
      toast.success('Request cancelled')
      onRefresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to cancel')
    } finally {
      setCancelLoading(null)
    }
  }

  if (!requests || requests.length === 0) {
    return null
  }

  return (
    <div className="billing-card">
      <h3>Upgrade Requests</h3>
      <div className="upgrade-requests-list">
        {requests.map((req) => {
          const cfg = STATUS_CONFIG[req.status]
          return (
            <div key={req._id} className="upgrade-request-item">
              <div className="upgrade-request-main">
                <div className="upgrade-request-header">
                  <span className="upgrade-request-plan">
                    {req.currentPlan} → <strong>{req.requestedPlan}</strong>
                  </span>
                  <span
                    className="upgrade-request-status"
                    style={{ background: cfg.bg, color: cfg.color }}
                  >
                    {cfg.label}
                  </span>
                </div>
                <div className="upgrade-request-meta">
                  <span>NPR {req.amount?.toLocaleString()}</span>
                  <span>•</span>
                  <span>{req.paymentMethod?.replace('_', ' ')}</span>
                  <span>•</span>
                  <span>TXN: {req.transactionId}</span>
                </div>
                <div className="upgrade-request-date">
                  Submitted: {new Date(req.createdAt).toLocaleString('en-NP')}
                </div>
                {req.status === 'rejected' && req.rejectionReason && (
                  <div className="upgrade-request-reason">
                    <strong>Rejection reason:</strong> {req.rejectionReason}
                  </div>
                )}
                {req.proofUrl && (
                  <a
                    href={req.proofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="upgrade-request-proof-link"
                  >
                    View payment proof →
                  </a>
                )}
              </div>
              {req.status === 'pending' && (
                <button
                  className="upgrade-btn-cancel"
                  onClick={() => handleCancel(req._id)}
                  disabled={cancelLoading === req._id}
                >
                  {cancelLoading === req._id ? 'Cancelling...' : 'Cancel'}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}