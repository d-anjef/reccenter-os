import { useState, useEffect, useCallback } from 'react'
import DashboardShell from '../../../components/layout/DashboardShell'
import toast          from 'react-hot-toast'
import {
  getPendingApprovalsApi,
  approveMemberApi,
  rejectMemberApi,
} from '../services/user.api'
import {
  CheckIcon, CloseIcon, ClockIcon,
  CheckCircleIcon, UsersIcon,
} from '../components/UserIcons'
import '../user.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  }) : '—'

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Skeleton Card ────────────────────────────────────────────────────────────

const ApprovalSkeleton = () => (
  <div className="approval-card" style={{ pointerEvents: 'none' }}>
    <div className="approval-card-header">
      <div className="u-skeleton" style={{ width: 44, height: 44, borderRadius: '50%' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div className="u-skeleton" style={{ width: '60%', height: 15 }} />
        <div className="u-skeleton" style={{ width: '40%', height: 11 }} />
      </div>
    </div>
    <div className="approval-details">
      {[0,1,2,3].map((i) => (
        <div key={i} className="approval-detail">
          <div className="u-skeleton" style={{ width: 40, height: 9, marginBottom: 4 }} />
          <div className="u-skeleton" style={{ width: '80%', height: 12 }} />
        </div>
      ))}
    </div>
    <div className="approval-actions">
      <div className="u-skeleton" style={{ flex: 1, height: 34, borderRadius: 8 }} />
      <div className="u-skeleton" style={{ flex: 1, height: 34, borderRadius: 8 }} />
    </div>
  </div>
)

// ─── Reject Modal ─────────────────────────────────────────────────────────────

const RejectModal = ({ member, onClose, onConfirm, loading }) => {
  const [reason, setReason] = useState('')
  const MIN = 10
  const MAX = 500

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const handleSubmit = () => {
    if (reason.trim().length < MIN) {
      toast.error(`Reason must be at least ${MIN} characters`)
      return
    }
    onConfirm(reason)
  }

  const isValid = reason.trim().length >= MIN

  return (
    <div className="u-modal-overlay" onClick={onClose}>
      <div className="u-modal" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="u-modal-header">
          <div>
            <div className="u-modal-title">Reject Registration</div>
            {member && (
              <div className="u-modal-subtitle">
                This will be sent to {member.name}
              </div>
            )}
          </div>
          <button className="u-modal-close" onClick={onClose} type="button">
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div className="u-modal-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label className="u-label">
              Rejection reason
              <span style={{ fontSize: 11, color: 'var(--u-red)', fontWeight: 400 }}>
                * Required
              </span>
            </label>
            <textarea
              className="u-textarea"
              rows={4}
              placeholder="Explain why this registration is being rejected…"
              value={reason}
              onChange={(e) => setReason(e.target.value.slice(0, MAX))}
              autoFocus
            />
            <div className="u-char-count">
              {reason.length < MIN && reason.length > 0 && (
                <span style={{ color: 'var(--u-red)', marginRight: 8 }}>
                  {MIN - reason.length} more character{MIN - reason.length !== 1 ? 's' : ''} needed
                </span>
              )}
              {reason.length} / {MAX}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="u-modal-footer">
          <button
            className="u-btn u-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            className="u-btn u-btn-danger"
            onClick={handleSubmit}
            disabled={loading || !isValid}
          >
            {loading ? 'Rejecting…' : 'Reject Member'}
          </button>
        </div>

      </div>
    </div>
  )
}

// ─── Approval Card ────────────────────────────────────────────────────────────

const ApprovalCard = ({ member, onApprove, onReject, actionId }) => {
  const busy = actionId === member._id

  return (
    <div className="approval-card">
      {/* Header */}
      <div className="approval-card-header">
        <div className="u-avatar lg">
          {member.profilePhoto
            ? <img src={member.profilePhoto} alt={member.name} />
            : getInitials(member.name)
          }
        </div>
        <div className="approval-identity">
          <h3 className="approval-name">{member.name}</h3>
          <span className="approval-username">@{member.username ?? '—'}</span>
        </div>
      </div>

      {/* Details grid */}
      <div className="approval-details">
        <div className="approval-detail">
          <span className="approval-detail-label">Email</span>
          <span className="approval-detail-value" title={member.email}>
            {member.email}
          </span>
        </div>
        <div className="approval-detail">
          <span className="approval-detail-label">Phone</span>
          <span className="approval-detail-value">{member.phone ?? '—'}</span>
        </div>
        <div className="approval-detail">
          <span className="approval-detail-label">Date of Birth</span>
          <span className="approval-detail-value">{fmtDate(member.dateOfBirth)}</span>
        </div>
        <div className="approval-detail">
          <span className="approval-detail-label">Registered</span>
          <span className="approval-detail-value">{fmtDate(member.createdAt)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="approval-actions">
        <button
          className="u-btn u-btn-success"
          onClick={() => onApprove(member._id, member.name)}
          disabled={busy}
        >
          <CheckIcon />
          {busy ? 'Approving…' : 'Approve'}
        </button>
        <button
          className="u-btn u-btn-danger"
          onClick={() => onReject(member)}
          disabled={busy}
        >
          <CloseIcon />
          Reject
        </button>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PendingApprovals = () => {
  const [pending, setPending]     = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [actionId, setActionId]   = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)  // member object

  const fetchPending = useCallback(async () => {
    setIsLoading(true)
    try {
      const res  = await getPendingApprovalsApi({ limit: 50 })
      const list = res.data?.data?.data ?? res.data?.data ?? []
      setPending(Array.isArray(list) ? list : [])
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to load approvals')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchPending() }, [fetchPending])

  const handleApprove = async (id, name) => {
    setActionId(id)
    try {
      await approveMemberApi(id)
      toast.success(`${name} approved`)
      setPending((prev) => prev.filter((p) => p._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to approve')
    } finally {
      setActionId(null)
    }
  }

  const handleRejectConfirm = async (reason) => {
    if (!rejectTarget) return
    setActionId(rejectTarget._id)
    try {
      await rejectMemberApi(rejectTarget._id, reason)
      toast.success('Member rejected')
      setPending((prev) => prev.filter((p) => p._id !== rejectTarget._id))
      setRejectTarget(null)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to reject')
    } finally {
      setActionId(null)
    }
  }

  return (
    <DashboardShell>
      <div className="u-root">
        <div className="u-page">

          {/* ── Header ── */}
          <div className="u-header">
            <div className="u-header-left">
              <span className="u-eyebrow">Management</span>
              <h1 className="u-title">Pending Approvals</h1>
              <p className="u-subtitle">
                Review and approve new member registrations
              </p>
            </div>
            <div className="u-header-actions">
              <span className={`u-count-badge${pending.length === 0 ? ' zero' : ''}`}>
                {isLoading ? '—' : pending.length === 0
                  ? 'All clear'
                  : `${pending.length} pending`
                }
              </span>
            </div>
          </div>

          {/* ── Grid ── */}
          {isLoading ? (
            <div className="approvals-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <ApprovalSkeleton key={i} />
              ))}
            </div>
          ) : pending.length > 0 ? (
            <div className="approvals-grid">
              {pending.map((member) => (
                <ApprovalCard
                  key={member._id}
                  member={member}
                  onApprove={handleApprove}
                  onReject={setRejectTarget}
                  actionId={actionId}
                />
              ))}
            </div>
          ) : (
            <div className="u-empty">
              <div className="u-empty-icon">
                <CheckCircleIcon />
              </div>
              <div className="u-empty-title">All caught up!</div>
              <div className="u-empty-desc">
                No pending member registrations right now.
                New requests will appear here.
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── Reject Modal ── */}
      {rejectTarget && (
        <RejectModal
          member={rejectTarget}
          onClose={() => setRejectTarget(null)}
          onConfirm={handleRejectConfirm}
          loading={actionId === rejectTarget._id}
        />
      )}
    </DashboardShell>
  )
}

export default PendingApprovals