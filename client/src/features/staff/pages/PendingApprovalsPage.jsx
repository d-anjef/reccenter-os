import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  getPendingApprovalsApi,
  approveMemberApi,
  rejectMemberApi,
} from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import '../styles/staff.styles.css'

const PendingApprovalsPage = () => {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [action, setAction] = useState(null) // { type, member }
  const [processing, setProcessing] = useState(false)
  const [reason, setReason] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await getPendingApprovalsApi({ limit: 50 })
      const data = res.data?.data
      const list = Array.isArray(data?.users)
        ? data.users
        : Array.isArray(data?.members)
        ? data.members
        : Array.isArray(data)
        ? data
        : []
      setMembers(list)
    } catch {
      setMembers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleConfirm = async () => {
    if (!action) return
    setProcessing(true)
    try {
      if (action.type === 'approve') {
        await approveMemberApi(action.member._id)
        toast.success(`${action.member.name} approved ✓`)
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
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">Member Approvals</h1>
            <p className="st-subtitle">
              {members.length} member{members.length === 1 ? '' : 's'} awaiting your review
            </p>
          </div>
        </div>

        {loading ? (
          <div className="st-skeleton-list">
            {[1, 2, 3].map((i) => <div key={i} className="st-skeleton-row" />)}
          </div>
        ) : members.length === 0 ? (
          <div className="st-empty">
            <div className="st-empty-icon">🎉</div>
            <h3>No pending approvals</h3>
            <p>New member sign-ups will appear here</p>
          </div>
        ) : (
          <div className="st-approval-grid">
            {members.map((m) => {
              const initials = m.name?.split(' ')
                .map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'
              return (
                <div key={m._id} className="st-approval-card">
                  <div className="st-approval-head">
                    <div className="st-approval-avatar">{initials}</div>
                    <div className="st-approval-info">
                      <h3>{m.name}</h3>
                      <p>{m.email}</p>
                    </div>
                  </div>
                  <div className="st-approval-meta">
                    <div className="st-approval-meta-row">
                      <span>Phone</span>
                      <strong>{m.phone || 'Not provided'}</strong>
                    </div>
                    <div className="st-approval-meta-row">
                      <span>Registered</span>
                      <strong>
                        {m.createdAt
                          ? new Date(m.createdAt).toLocaleDateString('en-GB', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })
                          : '—'}
                      </strong>
                    </div>
                  </div>
                  <div className="st-approval-actions">
                    <button
                      className="st-btn st-btn-ghost"
                      onClick={() => { setAction({ type: 'reject', member: m }); setReason('') }}
                    >
                      Reject
                    </button>
                    <button
                      className="st-btn st-btn-success"
                      onClick={() => setAction({ type: 'approve', member: m })}
                    >
                      ✓ Approve
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {action && (
          <ConfirmModal
            title={action.type === 'approve' ? 'Approve member?' : 'Reject member?'}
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
                  />
                </div>
              )}
            </div>
          </ConfirmModal>
        )}
      </div>
    </DashboardShell>
  )
}

export default PendingApprovalsPage