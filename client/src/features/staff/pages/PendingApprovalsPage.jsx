import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  getPendingApprovalsApi,
  approveMemberApi,
  rejectMemberApi,
} from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import {
  CheckCircleIcon, XCircleIcon, PartyIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const getInitials = (name) =>
  name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Approval Card ────────────────────────────────────────────────────────────

const ApprovalCard = ({ member: m, onApprove, onReject }) => (
  <div className="st-approval-card">

    {/* Head */}
    <div className="st-approval-head">
      <div className="st-approval-avatar">
        {getInitials(m.name)}
      </div>
      <div className="st-approval-info">
        <h3>{m.name}</h3>
        <p>{m.email}</p>
      </div>
    </div>

    {/* Meta */}
    <div className="st-approval-meta">
      <div className="st-approval-meta-row">
        <span>Phone</span>
        <strong>{m.phone ?? 'Not provided'}</strong>
      </div>
      <div className="st-approval-meta-row">
        <span>Registered</span>
        <strong>{fmtDate(m.createdAt)}</strong>
      </div>
    </div>

    {/* Actions */}
    <div className="st-approval-actions">
      <button
        className="st-btn st-btn-danger"
        onClick={() => onReject(m)}
      >
        <XCircleIcon />
        Reject
      </button>
      <button
        className="st-btn st-btn-success"
        onClick={() => onApprove(m)}
      >
        <CheckCircleIcon />
        Approve
      </button>
    </div>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const PendingApprovalsPage = () => {
  const [members,    setMembers]    = useState([])
  const [loading,    setLoading]    = useState(true)
  const [action,     setAction]     = useState(null)
  const [processing, setProcessing] = useState(false)
  const [reason,     setReason]     = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await getPendingApprovalsApi({ limit: 50 })
      const data = res.data?.data
      const list = Array.isArray(data?.users)   ? data.users
                : Array.isArray(data?.members)  ? data.members
                : Array.isArray(data)           ? data
                : []
      setMembers(list)
    } catch {
      setMembers([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleConfirm = async () => {
    if (!action) return
    setProcessing(true)
    try {
      if (action.type === 'approve') {
        await approveMemberApi(action.member._id)
        toast.success(`${action.member.name} approved`)
      } else {
        if (!reason.trim()) {
          toast.error('Please provide a reason')
          setProcessing(false)
          return
        }
        await rejectMemberApi(action.member._id, reason)
        toast.success(`${action.member.name} rejected`)
      }
      setAction(null)
      setReason('')
      load()
    } catch (err) {
      showApiError(err, 'Action failed')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Member Approvals</h1>
              <p className="st-subtitle">
                {members.length} member{members.length !== 1 ? 's' : ''} awaiting your review
              </p>
            </div>
          </div>

          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 80}ms`, height: 200 }}
                />
              ))}
            </div>
          ) : members.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><PartyIcon /></div>
              <h3>No pending approvals</h3>
              <p>New member signups will appear here</p>
            </div>
          ) : (
            <div className="st-approval-grid">
              {members.map((m, i) => (
                <div
                  key={m._id}
                  style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                >
                  <ApprovalCard
                    member={m}
                    onApprove={(m) => setAction({ type: 'approve', member: m })}
                    onReject={(m)  => { setAction({ type: 'reject', member: m }); setReason('') }}
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {action && (
        <ConfirmModal
          title={action.type === 'approve' ? 'Approve Member?' : 'Reject Member?'}
          confirmLabel={action.type === 'approve' ? 'Yes, approve' : 'Yes, reject'}
          variant={action.type === 'approve' ? 'success' : 'danger'}
          loading={processing}
          onConfirm={handleConfirm}
          onClose={() => { setAction(null); setReason('') }}
        >
          <div className="st-confirm-detail">
            <p>
              Are you sure you want to <strong>{action.type}</strong>{' '}
              <strong>{action.member.name}</strong>?
            </p>
            {action.type === 'reject' && (
              <div className="st-confirm-field">
                <label>Reason for rejection *</label>
                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="This will be sent to the member"
                  autoFocus
                />
              </div>
            )}
          </div>
        </ConfirmModal>
      )}
    </DashboardShell>
  )
}

export default PendingApprovalsPage