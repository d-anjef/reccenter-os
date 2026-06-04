import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  getPendingBankTransfersApi,
  verifyBankTransferApi,
  rejectBankTransferApi,
} from '../../payment/services/payment.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import '../styles/staff.styles.css'

const BankTransfersPage = () => {
  const [transfers, setTransfers] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null) // payment to preview
  const [action, setAction] = useState(null) // { type: 'verify' | 'reject', payment }
  const [processing, setProcessing] = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await getPendingBankTransfersApi({ limit: 50 })
      setTransfers(res.data?.data?.payments || [])
    } catch {
      setTransfers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleAction = async () => {
    if (!action) return
    setProcessing(true)
    try {
      if (action.type === 'verify') {
        await verifyBankTransferApi(action.payment._id)
        toast.success('✓ Bank transfer verified')
      } else {
        if (!rejectReason.trim() || rejectReason.length < 5) {
          toast.error('Please provide a reason (min 5 chars)')
          setProcessing(false)
          return
        }
        await rejectBankTransferApi(action.payment._id, rejectReason)
        toast.success('Bank transfer rejected')
      }
      setAction(null)
      setSelected(null)
      setRejectReason('')
      load()
    } catch (err) {
      showApiError(err, 'Action failed')
    } finally {
      setProcessing(false)
    }
  }

  const totalPending = transfers.reduce((sum, p) => sum + (p.amount || 0), 0)

  return (
    <DashboardShell>
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">Bank Transfer Verification</h1>
            <p className="st-subtitle">
              {transfers.length} transfer{transfers.length === 1 ? '' : 's'} awaiting review ·
              <strong> Rs {totalPending.toLocaleString()}</strong> total
            </p>
          </div>
        </div>

        {loading ? (
          <div className="st-skeleton-list">
            {[1, 2, 3].map((i) => <div key={i} className="st-skeleton-row" />)}
          </div>
        ) : transfers.length === 0 ? (
          <div className="st-empty">
            <div className="st-empty-icon">🎉</div>
            <h3>All caught up!</h3>
            <p>No bank transfers awaiting verification</p>
          </div>
        ) : (
          <div className="bt-staff-grid">
            {transfers.map((p) => (
              <div key={p._id} className="bt-staff-card" onClick={() => setSelected(p)}>
                <div className="bt-staff-card-thumb">
                  {p.bankTransferProof ? (
                    <img src={p.bankTransferProof} alt="Proof" />
                  ) : (
                    <div className="bt-staff-no-proof">No proof uploaded</div>
                  )}
                  <div className="bt-staff-card-overlay">
                    <span>👁️ Click to review</span>
                  </div>
                </div>
                <div className="bt-staff-card-body">
                  <div className="bt-staff-card-head">
                    <strong>{p.memberId?.name || 'Member'}</strong>
                    <span className="bt-staff-amount">Rs {p.amount.toLocaleString()}</span>
                  </div>
                  <div className="bt-staff-card-meta">
                    <span>{p.bankName}</span>
                    <span className="bt-staff-card-ref">#{p.bankReferenceNumber}</span>
                  </div>
                  <div className="bt-staff-card-time">
                    Submitted {timeAgo(p.updatedAt || p.createdAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Preview + actions modal */}
        {selected && (
          <div className="bt-preview-overlay" onClick={() => setSelected(null)}>
            <div className="bt-preview-modal" onClick={(e) => e.stopPropagation()}>
              <button className="bt-preview-close" onClick={() => setSelected(null)}>×</button>

              <div className="bt-preview-grid">
                {/* Image */}
                <div className="bt-preview-image-wrap">
                  {selected.bankTransferProof ? (
                    <img src={selected.bankTransferProof} alt="Payment proof" />
                  ) : (
                    <div className="bt-staff-no-proof">No proof uploaded</div>
                  )}
                </div>

                {/* Details */}
                <div className="bt-preview-info">
                  <h2>Review Transfer</h2>

                  <div className="bt-preview-section">
                    <h4>Member</h4>
                    <div className="bt-preview-row">
                      <span>Name</span><strong>{selected.memberId?.name}</strong>
                    </div>
                    <div className="bt-preview-row">
                      <span>Email</span><strong>{selected.memberId?.email}</strong>
                    </div>
                    {selected.memberId?.phone && (
                      <div className="bt-preview-row">
                        <span>Phone</span><strong>{selected.memberId.phone}</strong>
                      </div>
                    )}
                  </div>

                  <div className="bt-preview-section">
                    <h4>Payment</h4>
                    <div className="bt-preview-row">
                      <span>Amount</span>
                      <strong style={{ color: '#0f766e', fontSize: '1.125rem' }}>
                        Rs {selected.amount.toLocaleString()}
                      </strong>
                    </div>
                    <div className="bt-preview-row">
                      <span>Reference</span>
                      <code style={{ fontSize: '0.75rem' }}>
                        PAY-{String(selected._id).slice(-8).toUpperCase()}
                      </code>
                    </div>
                  </div>

                  <div className="bt-preview-section">
                    <h4>Bank Details</h4>
                    <div className="bt-preview-row">
                      <span>Bank</span><strong>{selected.bankName}</strong>
                    </div>
                    <div className="bt-preview-row">
                      <span>Bank Ref</span>
                      <code style={{ fontSize: '0.75rem' }}>{selected.bankReferenceNumber}</code>
                    </div>
                    {selected.bankTransferNotes && (
                      <div className="bt-preview-row">
                        <span>Notes</span>
                        <em style={{ fontSize: '0.813rem' }}>{selected.bankTransferNotes}</em>
                      </div>
                    )}
                  </div>

                  <div className="bt-preview-actions">
                    <button
                      className="st-btn st-btn-danger st-btn-full"
                      onClick={() => { setAction({ type: 'reject', payment: selected }); setRejectReason('') }}
                    >
                      ✕ Reject
                    </button>
                    <button
                      className="st-btn st-btn-success st-btn-full"
                      onClick={() => setAction({ type: 'verify', payment: selected })}
                    >
                      ✓ Verify & Approve
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Confirm action modal */}
        {action && (
          <ConfirmModal
            title={action.type === 'verify' ? 'Verify Bank Transfer?' : 'Reject Bank Transfer?'}
            confirmLabel={action.type === 'verify' ? 'Yes, verify' : 'Yes, reject'}
            variant={action.type === 'verify' ? 'success' : 'danger'}
            loading={processing}
            onConfirm={handleAction}
            onClose={() => { setAction(null); setRejectReason('') }}
          >
            <div className="st-confirm-detail">
              <p>
                {action.type === 'verify'
                  ? `Confirm receipt of Rs ${action.payment.amount.toLocaleString()} from ${action.payment.memberId?.name}? Their booking will be confirmed automatically.`
                  : `Reject ${action.payment.memberId?.name}'s transfer of Rs ${action.payment.amount.toLocaleString()}? They'll need to retry.`}
              </p>
              {action.type === 'reject' && (
                <div className="st-confirm-field">
                  <label>Rejection reason *</label>
                  <textarea
                    rows={3}
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="e.g. Reference number doesn't match, blurry screenshot, wrong amount…"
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

const timeAgo = (date) => {
  if (!date) return ''
  const diff = (Date.now() - new Date(date).getTime()) / 1000
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default BankTransfersPage