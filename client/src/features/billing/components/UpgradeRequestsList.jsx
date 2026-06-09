import { useState }          from 'react'
import { toast }             from 'react-hot-toast'
import { upgradeRequestApi } from '../services/upgradeRequest.api'
import {
  ClockIcon, CheckCircleIcon, XCircleIcon,
  ArrowRightIcon, ExternalLinkIcon,
} from './BillingIcons'

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_CONFIG = {
  pending : {
    cls  : 'b-req-pending',
    Icon : ClockIcon,
    label: 'Pending',
  },
  approved: {
    cls  : 'b-req-approved',
    Icon : CheckCircleIcon,
    label: 'Approved',
  },
  rejected: {
    cls  : 'b-req-rejected',
    Icon : XCircleIcon,
    label: 'Rejected',
  },
}

const fmtMethod = (m) =>
  m?.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) ?? '—'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-NP', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }) : '—'

// ─── Request Row ──────────────────────────────────────────────────────────────

const RequestRow = ({ req, onCancel, cancelLoading }) => {
  const cfg = STATUS_CONFIG[req.status] ?? STATUS_CONFIG.pending

  return (
    <div
      className="upgrade-request-row"
      style={{ animationDelay: '0ms' }}
    >
      <div className="upgrade-request-body">

        {/* Plan arrow + status */}
        <div className="upgrade-request-plan-row">
          <span className="upgrade-request-arrow">
            <span style={{ textTransform: 'capitalize', color: 'var(--b-text-3)' }}>
              {req.currentPlan}
            </span>
            <ArrowRightIcon />
            <span style={{ textTransform: 'capitalize' }}>
              {req.requestedPlan}
            </span>
          </span>

          <span className={`b-req-status ${cfg.cls}`}>
            <cfg.Icon />
            {cfg.label}
          </span>
        </div>

        {/* Meta chips */}
        <div className="upgrade-request-meta-row">
          <span className="upgrade-meta-chip">
            NPR {req.amount?.toLocaleString()}
          </span>
          <div className="upgrade-meta-sep" />
          <span className="upgrade-meta-chip">
            {fmtMethod(req.paymentMethod)}
          </span>
          {req.transactionId && (
            <>
              <div className="upgrade-meta-sep" />
              <span className="upgrade-meta-chip"
                style={{ fontFamily: 'monospace', fontSize: 11 }}>
                {req.transactionId}
              </span>
            </>
          )}
        </div>

        {/* Date */}
        <div className="upgrade-request-date">
          Submitted {fmtDate(req.createdAt)}
        </div>

        {/* Rejection reason */}
        {req.status === 'rejected' && req.rejectionReason && (
          <div className="upgrade-rejection-reason">
            <strong>Reason:</strong> {req.rejectionReason}
          </div>
        )}

        {/* Proof link */}
        {req.proofUrl && (
          <a
            href={req.proofUrl}
            target="_blank"
            rel="noreferrer"
            className="upgrade-proof-link"
          >
            View payment proof
            <ExternalLinkIcon />
          </a>
        )}
      </div>

      {/* Cancel button (pending only) */}
      {req.status === 'pending' && (
        <button
          className="b-btn b-btn-danger b-btn-sm"
          onClick={() => onCancel(req._id)}
          disabled={cancelLoading === req._id}
          style={{ flexShrink: 0, alignSelf: 'flex-start', marginTop: 4 }}
        >
          {cancelLoading === req._id ? 'Cancelling…' : 'Cancel'}
        </button>
      )}
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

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

  if (!requests?.length) return null

  const pendingCount = requests.filter((r) => r.status === 'pending').length

  return (
    <div className="b-panel">
      <div className="b-panel-header">
        <span className="b-panel-title">
          <ClockIcon />
          Upgrade Requests
        </span>
        {pendingCount > 0 && (
          <span className="b-panel-count">
            {pendingCount} pending
          </span>
        )}
      </div>

      <div className="upgrade-requests-list">
        {requests.map((req, i) => (
          <RequestRow
            key={req._id}
            req={req}
            onCancel={handleCancel}
            cancelLoading={cancelLoading}
          />
        ))}
      </div>
    </div>
  )
}