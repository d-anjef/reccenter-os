// client/src/features/superadmin/components/UpgradeRequestCard.jsx

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { upgradeRequestApi } from '../../billing/services/upgradeRequest.api'
import RejectModal from './RejectReasonModal'

const STATUS_CONFIG = {
  pending:  { color: '#f59e0b', bg: '#fef3c7', label: 'Pending'  },
  approved: { color: '#22c55e', bg: '#dcfce7', label: 'Approved' },
  rejected: { color: '#ef4444', bg: '#fee2e2', label: 'Rejected' },
}

export default function UpgradeRequestCard({ request, onRefresh }) {
  const [loading, setLoading]             = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showProof, setShowProof]         = useState(false)

  const cfg = STATUS_CONFIG[request.status]

  const handleApprove = async () => {
    if (!window.confirm(
      `Approve upgrade to ${request.requestedPlan.toUpperCase()} for ${request.centerId?.name}?\n\n` +
      `This will activate the plan and generate an invoice.`
    )) return

    setLoading(true)
    try {
      await upgradeRequestApi.approve(request._id)
      toast.success(`Upgrade approved! Owner has been notified.`)
      onRefresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to approve')
    } finally {
      setLoading(false)
    }
  }

  const handleReject = async (reason) => {
    setLoading(true)
    try {
      await upgradeRequestApi.reject(request._id, reason)
      toast.success('Request rejected. Owner has been notified.')
      setShowRejectModal(false)
      onRefresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reject')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className={`sa-request-card status-${request.status}`}>
        {/* Header */}
        <div className="sa-request-card-header">
          <div>
            <div className="sa-request-center">
              {request.centerId?.name || 'Unknown Center'}
            </div>
            <div className="sa-request-owner">
              {request.requestedBy?.name} • {request.requestedBy?.email}
            </div>
          </div>
          <span
            className="sa-request-badge"
            style={{ background: cfg.bg, color: cfg.color }}
          >
            {cfg.label}
          </span>
        </div>

        {/* Plan transition */}
        <div className="sa-request-transition">
          <span className="sa-request-from">{request.currentPlan}</span>
          <span className="sa-request-arrow">→</span>
          <span className="sa-request-to">{request.requestedPlan}</span>
          <span className="sa-request-amount">
            NPR {request.amount?.toLocaleString()}
          </span>
        </div>

        {/* Payment details */}
        <div className="sa-request-payment">
          <div className="sa-request-row">
            <span className="sa-request-label">Method:</span>
            <span className="sa-request-value">
              {request.paymentMethod?.replace('_', ' ')}
            </span>
          </div>
          <div className="sa-request-row">
            <span className="sa-request-label">Transaction ID:</span>
            <code className="sa-request-txn">{request.transactionId}</code>
          </div>
          <div className="sa-request-row">
            <span className="sa-request-label">Submitted:</span>
            <span className="sa-request-value">
              {new Date(request.createdAt).toLocaleString('en-NP')}
            </span>
          </div>
          {request.notes && (
            <div className="sa-request-row">
              <span className="sa-request-label">Notes:</span>
              <span className="sa-request-value">{request.notes}</span>
            </div>
          )}
        </div>

        {/* Proof preview */}
        {request.proofUrl && (
          <div className="sa-request-proof">
            <button
              className="sa-proof-toggle"
              onClick={() => setShowProof((v) => !v)}
            >
              {showProof ? '▼ Hide proof' : '▶ View payment proof'}
            </button>
            {showProof && (
              <div className="sa-proof-image-wrap">
                <a href={request.proofUrl} target="_blank" rel="noreferrer">
                  <img src={request.proofUrl} alt="proof" className="sa-proof-image" />
                </a>
                <a
                  href={request.proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="sa-proof-open-link"
                >
                  Open full size ↗
                </a>
              </div>
            )}
          </div>
        )}

        {/* Review info if processed */}
        {request.status !== 'pending' && (
          <div className="sa-request-reviewed">
            Reviewed by <strong>{request.reviewedBy?.name || 'Unknown'}</strong> on{' '}
            {request.reviewedAt && new Date(request.reviewedAt).toLocaleString('en-NP')}
          </div>
        )}

        {request.status === 'rejected' && request.rejectionReason && (
          <div className="sa-request-rejection">
            <strong>Rejection reason:</strong> {request.rejectionReason}
          </div>
        )}

        {/* Action buttons */}
        {request.status === 'pending' && (
          <div className="sa-request-actions">
            <button
              className="sa-action-btn reject"
              onClick={() => setShowRejectModal(true)}
              disabled={loading}
            >
              ✕ Reject
            </button>
            <button
              className="sa-action-btn approve"
              onClick={handleApprove}
              disabled={loading}
            >
              {loading ? 'Processing...' : '✓ Approve & Activate'}
            </button>
          </div>
        )}
      </div>

      {showRejectModal && (
        <RejectModal
          requestInfo={request}
          onClose={() => setShowRejectModal(false)}
          onConfirm={handleReject}
          loading={loading}
        />
      )}
    </>
  )
}