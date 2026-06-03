import { useState, useEffect } from 'react'
import { Link }                 from 'react-router-dom'
import toast                    from 'react-hot-toast'
import {
  getPendingApprovalsApi,
  approveMemberApi,
  rejectMemberApi,
} from '../../user/services/user.api'

const PendingApprovalsWidget = ({ onCountChange }) => {
  const [pending,     setPending]   = useState([])
  const [isLoading,   setIsLoading] = useState(true)
  const [actionId,    setActionId]  = useState(null)
  const [rejectModal, setRejectModal] = useState({ open: false, userId: null, name: '' })
  const [rejectReason, setRejectReason] = useState('')

  const fetchPending = async () => {
    try {
      const res  = await getPendingApprovalsApi({ limit: 5 })
      const list = res.data?.data?.data ?? []
      setPending(list)
      onCountChange?.(list.length)
    } catch (err) {
      console.error('Failed to load pending approvals', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchPending() }, [])

  const handleApprove = async (id, name) => {
    setActionId(id)
    try {
      await approveMemberApi(id)
      toast.success(`${name} approved`)
      const next = pending.filter((p) => p._id !== id)
      setPending(next)
      onCountChange?.(next.length)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to approve')
    } finally {
      setActionId(null)
    }
  }

  const openRejectModal = (id, name) => {
    setRejectModal({ open: true, userId: id, name })
    setRejectReason('')
  }

  const closeRejectModal = () => {
    setRejectModal({ open: false, userId: null, name: '' })
    setRejectReason('')
  }

  const handleReject = async () => {
    if (rejectReason.trim().length < 10) {
      toast.error('Reason must be at least 10 characters')
      return
    }
    setActionId(rejectModal.userId)
    try {
      await rejectMemberApi(rejectModal.userId, rejectReason)
      toast.success(`${rejectModal.name} rejected`)
      const next = pending.filter((p) => p._id !== rejectModal.userId)
      setPending(next)
      onCountChange?.(next.length)
      closeRejectModal()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to reject')
    } finally {
      setActionId(null)
    }
  }

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return ''
    const diff    = Date.now() - new Date(dateStr).getTime()
    const minutes = Math.floor(diff / 60000)
    const hours   = Math.floor(diff / 3600000)
    const days    = Math.floor(diff / 86400000)
    if (minutes < 60) return `${minutes}m ago`
    if (hours   < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="card">
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 24, height: 24 }} />
        </div>
      </div>
    )
  }

  // Empty state — keep widget hidden when no pending
  if (pending.length === 0) {
    return null
  }

  return (
    <>
      <div className="dash-section">
        <div className="dash-section-header">
          <h2 className="dash-section-title">
            Pending Approvals
            <span className="badge badge-warning" style={{ marginLeft: 8 }}>
              {pending.length}
            </span>
          </h2>
          <Link to="/owner/approvals" className="dash-section-action">
            View all →
          </Link>
        </div>

        <div className="card">
          <div className="approval-widget-list">
            {pending.map((member) => (
              <div key={member._id} className="approval-widget-row">

                <div className="approval-widget-avatar">
                  {member.profilePhoto
                    ? <img src={member.profilePhoto} alt={member.name} />
                    : (member.name?.charAt(0).toUpperCase() ?? '?')}
                </div>

                <div className="approval-widget-info">
                  <div className="approval-widget-name">
                    {member.name}
                    <span className="approval-widget-username">@{member.username}</span>
                  </div>
                  <div className="approval-widget-meta">
                    <span>{member.email}</span>
                    {member.phone && <span>· {member.phone}</span>}
                    <span>· {formatTimeAgo(member.createdAt)}</span>
                  </div>
                </div>

                <div className="approval-widget-actions">
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => handleApprove(member._id, member.name)}
                    disabled={actionId === member._id}
                  >
                    {actionId === member._id ? '...' : 'Approve'}
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => openRejectModal(member._id, member.name)}
                    disabled={actionId === member._id}
                  >
                    Reject
                  </button>
                </div>

              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectModal.open && (
        <div className="modal-overlay" onClick={closeRejectModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Reject {rejectModal.name}</h3>
            <p className="text-muted text-sm mb-4">
              Please provide a reason. This will be emailed to the member.
            </p>

            <textarea
              className="form-input"
              rows={4}
              placeholder="Reason for rejection (min 10 characters)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              maxLength={500}
              autoFocus
              style={{ resize: 'vertical', minHeight: 100 }}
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
    </>
  )
}

export default PendingApprovalsWidget