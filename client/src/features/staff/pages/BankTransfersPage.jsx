import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  getPendingBankTransfersApi,
  verifyBankTransferApi,
  rejectBankTransferApi,
} from '../../payment/services/payment.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import {
  CloseIcon, EyeIcon, CheckCircleIcon, XCircleIcon,
  BankIcon, PartyIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const timeAgo = (date) => {
  if (!date) return ''
  const diff = (Date.now() - new Date(date).getTime()) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`

// ─── Bank Transfer Card ───────────────────────────────────────────────────────

const TransferCard = ({ payment: p, onClick }) => (
  <div className="bt-staff-card" onClick={onClick}>
    {/* Thumbnail */}
    <div className="bt-staff-card-thumb">
      {p.bankTransferProof ? (
        <img src={p.bankTransferProof} alt="Payment proof" loading="lazy" />
      ) : (
        <div className="bt-staff-no-proof">No proof uploaded</div>
      )}

      <div className="bt-staff-card-overlay">
        <EyeIcon />
        Click to review
      </div>
    </div>

    {/* Body */}
    <div className="bt-staff-card-body">
      <div className="bt-staff-card-head">
        <strong>{p.memberId?.name ?? 'Member'}</strong>
        <span className="bt-staff-amount">{fmtMoney(p.amount)}</span>
      </div>

      <div className="bt-staff-card-meta">
        <span>{p.bankName ?? 'Bank'}</span>
        <span className="bt-staff-card-ref">
          #{p.bankReferenceNumber ?? '—'}
        </span>
      </div>

      <div className="bt-staff-card-time">
        Submitted {timeAgo(p.updatedAt ?? p.createdAt)}
      </div>
    </div>
  </div>
)

// ─── Preview Modal ────────────────────────────────────────────────────────────

const PreviewModal = ({ payment: p, onClose, onVerify, onReject }) => {

  // ESC closes
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="bt-preview-overlay" onClick={onClose}>
      <div className="bt-preview-modal" onClick={(e) => e.stopPropagation()}>

        <button className="bt-preview-close" onClick={onClose}>
          <CloseIcon />
        </button>

        <div className="bt-preview-grid">

          {/* Image */}
          <div className="bt-preview-image-wrap">
            {p.bankTransferProof ? (
              <img src={p.bankTransferProof} alt="Payment proof" />
            ) : (
              <div className="bt-staff-no-proof">No proof uploaded</div>
            )}
          </div>

          {/* Info */}
          <div className="bt-preview-info">
            <h2>Review Transfer</h2>

            {/* Member section */}
            <div className="bt-preview-section">
              <h4>Member</h4>
              <div className="bt-preview-row">
                <span>Name</span>
                <strong>{p.memberId?.name ?? '—'}</strong>
              </div>
              <div className="bt-preview-row">
                <span>Email</span>
                <strong>{p.memberId?.email ?? '—'}</strong>
              </div>
              {p.memberId?.phone && (
                <div className="bt-preview-row">
                  <span>Phone</span>
                  <strong>{p.memberId.phone}</strong>
                </div>
              )}
            </div>

            {/* Payment section */}
            <div className="bt-preview-section">
              <h4>Payment</h4>
              <div className="bt-preview-row">
                <span>Amount</span>
                <strong style={{ color: 'var(--st-blue)', fontSize: 16 }}>
                  {fmtMoney(p.amount)}
                </strong>
              </div>
              <div className="bt-preview-row">
                <span>Reference</span>
                <code>PAY-{String(p._id).slice(-8).toUpperCase()}</code>
              </div>
            </div>

            {/* Bank Details */}
            <div className="bt-preview-section">
              <h4>Bank Details</h4>
              <div className="bt-preview-row">
                <span>Bank</span>
                <strong>{p.bankName ?? '—'}</strong>
              </div>
              <div className="bt-preview-row">
                <span>Bank Ref</span>
                <code>{p.bankReferenceNumber ?? '—'}</code>
              </div>
              {p.bankTransferNotes && (
                <div className="bt-preview-row">
                  <span>Notes</span>
                  <em>{p.bankTransferNotes}</em>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="bt-preview-actions">
              <button
                className="st-btn st-btn-danger st-btn-full"
                onClick={onReject}
              >
                <XCircleIcon />
                Reject
              </button>
              <button
                className="st-btn st-btn-success st-btn-full"
                onClick={onVerify}
              >
                <CheckCircleIcon />
                Verify
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const BankTransfersPage = () => {
  const [transfers,   setTransfers]   = useState([])
  const [loading,     setLoading]     = useState(true)
  const [selected,    setSelected]    = useState(null)
  const [action,      setAction]      = useState(null)
  const [processing,  setProcessing]  = useState(false)
  const [rejectReason, setRejectReason] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPendingBankTransfersApi({ limit: 50 })
      setTransfers(res.data?.data?.payments ?? [])
    } catch {
      setTransfers([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleAction = async () => {
    if (!action) return
    setProcessing(true)
    try {
      if (action.type === 'verify') {
        await verifyBankTransferApi(action.payment._id)
        toast.success('Bank transfer verified')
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

  const totalPending = transfers.reduce((sum, p) => sum + (p.amount ?? 0), 0)

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          {/* Header */}
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Bank Transfer Verification</h1>
              <p className="st-subtitle">
                {transfers.length} transfer{transfers.length !== 1 ? 's' : ''} awaiting review
                {transfers.length > 0 && (
                  <> · <strong>{fmtMoney(totalPending)}</strong> total</>
                )}
              </p>
            </div>
          </div>

          {/* Content */}
          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 80}ms`, height: 220 }}
                />
              ))}
            </div>
          ) : transfers.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><PartyIcon /></div>
              <h3>All caught up!</h3>
              <p>No bank transfers awaiting verification</p>
            </div>
          ) : (
            <div className="bt-staff-grid">
              {transfers.map((p, i) => (
                <div
                  key={p._id}
                  style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                >
                  <TransferCard
                    payment={p}
                    onClick={() => setSelected(p)}
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* Preview Modal */}
      {selected && (
        <PreviewModal
          payment={selected}
          onClose={() => setSelected(null)}
          onVerify={() => setAction({ type: 'verify', payment: selected })}
          onReject={() => {
            setAction({ type: 'reject', payment: selected })
            setRejectReason('')
          }}
        />
      )}

      {/* Confirm Modal */}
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
                ? `Confirm receipt of ${fmtMoney(action.payment.amount)} from ${action.payment.memberId?.name}? Their booking will be confirmed automatically.`
                : `Reject ${action.payment.memberId?.name}'s transfer of ${fmtMoney(action.payment.amount)}? They'll need to retry.`
              }
            </p>
            {action.type === 'reject' && (
              <div className="st-confirm-field">
                <label>Rejection reason *</label>
                <textarea
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Reference doesn't match, blurry screenshot, wrong amount…"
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

export default BankTransfersPage