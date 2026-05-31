import { useState, useEffect } from 'react'
import DashboardShell           from '../../../components/layout/DashboardShell'
import toast                    from 'react-hot-toast'
import {
  getPendingApprovalsApi,
  approveMemberApi,
  rejectMemberApi,
} from '../services/user.api'
import '../user.styles.css'

const PendingApprovals = () => {
  const [pending, setPending]      = useState([])
  const [isLoading, setIsLoading]  = useState(true)
  const [actionId, setActionId]    = useState(null)
  const [rejectModal, setRejectModal] = useState({ open: false, userId: null })
  const [rejectReason, setRejectReason] = useState('')

  const fetchPending = async () => {
  setIsLoading(true)
  try {
    const res = await getPendingApprovalsApi({ limit: 50 })
    const list = res.data?.data?.data ?? []
    setPending(list)
  } catch (err) {
    toast.error(err.response?.data?.message ?? 'Failed to load')
  } finally {
    setIsLoading(false)
  }
}

  useEffect(() => { fetchPending() }, [])

  const handleApprove = async (id, name) => {
    setActionId(id)
    try {
      await approveMemberApi(id)
      toast.success(name + ' approved successfully')
      setPending((prev) => prev.filter((p) => p._id !== id))
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to approve')
    } finally {
      setActionId(null)
    }
  }

  const openRejectModal = (id) => {
    setRejectModal({ open: true, userId: id })
    setRejectReason('')
  }

  const closeRejectModal = () => {
    setRejectModal({ open: false, userId: null })
    setRejectReason('')
  }

  const handleReject = async () => {
    if (rejectReason.trim().length < 10) {
      toast.error('Please provide a reason (at least 10 characters)')
      return
    }

    setActionId(rejectModal.userId)
    try {
      await rejectMemberApi(rejectModal.userId, rejectReason)
      toast.success('Member rejected')
      setPending((prev) => prev.filter((p) => p._id !== rejectModal.userId))
      closeRejectModal()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to reject')
    } finally {
      setActionId(null)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Pending Approvals</h1>
        <span className="badge badge-warning">
          {pending.length} pending
        </span>
      </div>

      <p className="text-muted mb-4">
        Review and approve new member registrations.
      </p>

      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : pending.length > 0 ? (
        <div className="approvals-grid">
          {pending.map((member) => (
            <div key={member._id} className="approval-card">

              <div className="approval-card-header">
                <div className="approval-avatar">
                  {member.profilePhoto
                    ? <img src={member.profilePhoto} alt={member.name} />
                    : member.name?.charAt(0).toUpperCase() ?? '?'}
                </div>
                <div className="approval-info">
                  <h3 className="approval-name">{member.name}</h3>
                  <span className="approval-username">@{member.username}</span>
                </div>
              </div>

              <div className="approval-details">
                <div className="approval-detail">
                  <span className="approval-detail-label">Email</span>
                  <span className="approval-detail-value">{member.email}</span>
                </div>
                <div className="approval-detail">
                  <span className="approval-detail-label">Phone</span>
                  <span className="approval-detail-value">{member.phone ?? '—'}</span>
                </div>
                <div className="approval-detail">
                  <span className="approval-detail-label">DOB</span>
                  <span className="approval-detail-value">{formatDate(member.dateOfBirth)}</span>
                </div>
                <div className="approval-detail">
                  <span className="approval-detail-label">Registered</span>
                  <span className="approval-detail-value">{formatDate(member.createdAt)}</span>
                </div>
              </div>

              <div className="approval-actions">
                <button
                  className="btn btn-success btn-sm"
                  onClick={() => handleApprove(member._id, member.name)}
                  disabled={actionId === member._id}
                >
                  {actionId === member._id ? '...' : '✓ Approve'}
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => openRejectModal(member._id)}
                  disabled={actionId === member._id}
                >
                  ✕ Reject
                </button>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">✅</div>
          <h3 style={{ color: 'var(--color-text)' }}>All caught up!</h3>
          <p className="text-muted text-sm">
            No pending member approvals at the moment.
          </p>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="modal-overlay" onClick={closeRejectModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Reject Registration</h3>
            <p className="text-muted text-sm mb-4">
              Please provide a reason. This will be sent to the member.
            </p>

            <textarea
              className="form-input"
              rows={4}
              placeholder="Reason for rejection (min 10 characters)..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              maxLength={500}
              style={{ resize: 'vertical', minHeight: '100px' }}
            />

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={closeRejectModal}>
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleReject}
                disabled={actionId !== null}
              >
                {actionId ? 'Rejecting...' : 'Reject Member'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}

export default PendingApprovals