import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast           from 'react-hot-toast'
import DashboardShell  from '../../../components/layout/DashboardShell'
import { getPaymentsApi, getInvoiceApi } from '../services/payment.api'
import {
  CloseIcon, DownloadIcon, ReceiptIcon,
  BankIcon, WalletIcon, CashIcon, UploadIcon,
} from '../components/PaymentIcons'
import '../payment.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const METHOD_META = {
  esewa        : { Icon: WalletIcon, label: 'eSewa',         bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0' },
  khalti       : { Icon: WalletIcon, label: 'Khalti',        bg: '#faf5ff', color: '#9333ea', border: '#e9d5ff' },
  cash         : { Icon: CashIcon,   label: 'Cash',          bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
  bank_transfer: { Icon: BankIcon,   label: 'Bank Transfer', bg: '#eff6ff', color: '#2563eb', border: '#bfdbfe' },
}

const STATUS_META = {
  completed                : { label: 'Completed',         cls: 'pay-st-completed'    },
  pending                  : { label: 'Pending',           cls: 'pay-st-pending'      },
  pending_cash             : { label: 'Pay at Counter',    cls: 'pay-st-pending_cash' },
  pending_bank_verification: { label: 'Awaiting Review',   cls: 'pay-st-pending_bank' },
  awaiting_proof           : { label: 'Upload Proof',      cls: 'pay-st-pending'      },
  failed                   : { label: 'Failed',            cls: 'pay-st-failed'       },
  rejected                 : { label: 'Rejected',          cls: 'pay-st-failed'       },
  refunded                 : { label: 'Refunded',          cls: 'pay-st-refunded'     },
}

const STATUS_FILTERS = [
  { value: '',                          label: 'All'           },
  { value: 'completed',                 label: 'Completed'     },
  { value: 'pending',                   label: 'Pending'       },
  { value: 'pending_bank_verification', label: 'Awaiting'      },
  { value: 'failed',                    label: 'Failed'        },
  { value: 'refunded',                  label: 'Refunded'      },
]

const METHOD_FILTERS = [
  { value: 'khalti',        label: 'Khalti' },
  { value: 'esewa',         label: 'eSewa'  },
  { value: 'bank_transfer', label: 'Bank'   },
  { value: 'cash',          label: 'Cash'   },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })

const fmtDateTime = (d) =>
  new Date(d).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

const getEffectiveStatus = (payment) => {
  // If awaiting verification but no proof uploaded → show "Upload Proof"
  if (
    payment.status === 'pending_bank_verification' &&
    !payment.bankTransferProof &&
    ['esewa', 'khalti', 'bank_transfer'].includes(payment.method)
  ) {
    return 'awaiting_proof'
  }
  return payment.status
}

const getUploadRoute = (method) => ({
  esewa        : '/member/payment/esewa',
  khalti       : '/member/payment/khalti',
  bank_transfer: '/member/payment/bank-transfer',
})[method] || null

// ─── Skeleton ────────────────────────────────────────────────────────────────

const SkeletonRows = () => (
  <div className="pay-skeleton-list">
    {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="pay-skeleton-row"
        style={{ animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)

// ─── Payment Card ────────────────────────────────────────────────────────────

const PayCard = ({ payment, onClick, onResumeUpload }) => {
  const meta   = METHOD_META[payment.method] ?? METHOD_META.cash
  const effectiveStatus = getEffectiveStatus(payment)
  const status = STATUS_META[effectiveStatus] ?? { label: payment.status, cls: '' }
  const { Icon } = meta
  const needsProof = effectiveStatus === 'awaiting_proof'

  const handleClick = () => {
    if (needsProof) {
      onResumeUpload(payment)
    } else {
      onClick(payment)
    }
  }

  return (
    <div
      className="pay-card"
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      {/* Method icon */}
      <div
        className="pay-card-icon"
        style={{
          background: meta.bg,
          color     : meta.color,
          border    : `1px solid ${meta.border}`,
        }}
      >
        <Icon />
      </div>

      {/* Main info */}
      <div className="pay-card-main">
        <div className="pay-card-top">
          <span className="pay-card-method">{meta.label}</span>
          <span className="pay-card-date">{fmtDate(payment.createdAt)}</span>
        </div>
        <div className="pay-card-mid">
          <span className="pay-card-ref-type">
            {payment.referenceType}
          </span>
          {payment.gatewayRef && (
            <span className="pay-card-gateway-ref">
              · {String(payment.gatewayRef).slice(0, 16)}
            </span>
          )}
        </div>
      </div>

      {/* Amount + status */}
      <div className="pay-card-right">
        <span className="pay-card-amount">
          Rs {Number(payment.amount).toLocaleString()}
        </span>
        <span className={`pay-status ${status.cls}`}>
          {needsProof && <UploadIcon style={{ width: 11, height: 11, marginRight: 3 }} />}
          {status.label}
        </span>
      </div>
    </div>
  )
}

// ─── Detail Modal ────────────────────────────────────────────────────────────

const DetailRow = ({ label, value, mono }) => (
  <div className="pay-modal-row">
    <span className="pay-modal-row-label">{label}</span>
    <span
      className="pay-modal-row-value"
      style={mono ? { fontFamily: 'monospace', fontSize: 12 } : {}}
    >
      {value}
    </span>
  </div>
)

const PayDetailModal = ({ payment, onClose, onDownload, downloading }) => {
  const meta   = METHOD_META[payment.method] ?? METHOD_META.cash
  const effectiveStatus = getEffectiveStatus(payment)
  const status = STATUS_META[effectiveStatus] ?? { label: payment.status, cls: '' }
  const { Icon } = meta

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const subtotal = payment.amount - (payment.vatAmount || 0)

  return (
    <div className="pay-modal-overlay" onClick={onClose}>
      <div className="pay-modal" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="pay-modal-head">
          <span className="pay-modal-head-title">Payment Details</span>
          <button className="pay-modal-close" onClick={onClose} type="button">
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div className="pay-modal-body">

          {/* Icon */}
          <div
            className="pay-modal-method-icon"
            style={{
              background: meta.bg,
              color     : meta.color,
              border    : `1px solid ${meta.border}`,
            }}
          >
            <Icon />
          </div>

          {/* Amount */}
          <div className="pay-modal-amount">
            Rs {Number(payment.amount).toLocaleString()}
          </div>

          {/* Status */}
          <span className={`pay-status ${status.cls}`}>
            {status.label}
          </span>

          {/* Details table */}
          <div className="pay-modal-rows">
            <DetailRow
              label="Payment ID"
              value={String(payment._id).slice(-12).toUpperCase()}
              mono
            />
            <DetailRow label="Method" value={meta.label} />
            <DetailRow
              label="Type"
              value={
                <span style={{ textTransform: 'capitalize' }}>
                  {payment.referenceType}
                </span>
              }
            />
            <DetailRow label="Date" value={fmtDateTime(payment.createdAt)} />

            {payment.vatAmount > 0 && <>
              <DetailRow
                label="Subtotal"
                value={`Rs ${subtotal.toLocaleString()}`}
              />
              <DetailRow
                label={`VAT (${payment.vatPercent ?? 13}%)`}
                value={`Rs ${payment.vatAmount.toLocaleString()}`}
              />
            </>}

            <DetailRow
              label="Total"
              value={
                <strong style={{ color: 'var(--pay-green)', fontSize: 14 }}>
                  Rs {Number(payment.amount).toLocaleString()}
                </strong>
              }
            />

            {payment.gatewayRef && (
              <DetailRow label="Gateway Ref" value={payment.gatewayRef} mono />
            )}
            {payment.bankName && (
              <DetailRow label="Bank" value={payment.bankName} />
            )}
            {payment.bankReferenceNumber && (
              <DetailRow label="Bank Ref" value={payment.bankReferenceNumber} mono />
            )}
            {payment.rejectionReason && (
              <DetailRow
                label="Rejection"
                value={
                  <span style={{ color: 'var(--pay-red)' }}>
                    {payment.rejectionReason}
                  </span>
                }
              />
            )}
          </div>

          {/* Proof preview if uploaded */}
          {payment.bankTransferProof && (
            <div style={{ marginTop: 8, width: '100%' }}>
              <div style={{
                fontSize: 11, fontWeight: 600, color: 'var(--pay-text-4)',
                letterSpacing: '0.06em', textTransform: 'uppercase',
                marginBottom: 8,
              }}>
                Payment Proof
              </div>
              <img
                src={payment.bankTransferProof}
                alt="Payment proof"
                style={{
                  width        : '100%',
                  borderRadius : 8,
                  border       : '1px solid var(--pay-border)',
                  cursor       : 'pointer',
                }}
                onClick={() => window.open(payment.bankTransferProof, '_blank')}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pay-modal-foot">
          <button
            className="pay-btn pay-btn-ghost"
            onClick={onClose}
          >
            Close
          </button>
          {payment.status === 'completed' && (
            <button
              className="pay-btn pay-btn-primary"
              onClick={onDownload}
              disabled={downloading}
            >
              <DownloadIcon />
              {downloading ? 'Generating…' : 'Download Invoice'}
            </button>
          )}
        </div>

      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PaymentHistory = () => {
  const navigate = useNavigate()

  const [payments,      setPayments]      = useState([])
  const [loading,       setLoading]       = useState(true)
  const [statusFilter,  setStatusFilter]  = useState('')
  const [methodFilter,  setMethodFilter]  = useState('')
  const [downloadingId, setDownloadingId] = useState(null)
  const [selected,      setSelected]      = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: 50 }
      if (statusFilter) params.status = statusFilter
      if (methodFilter) params.method = methodFilter
      const res = await getPaymentsApi(params)
      setPayments(res.data?.data?.payments ?? [])
    } catch {
      setPayments([])
    } finally {
      setLoading(false)
    }
  }, [statusFilter, methodFilter])

  useEffect(() => { load() }, [load])

  const handleDownload = async (paymentId) => {
    setDownloadingId(paymentId)
    try {
      const res = await getInvoiceApi(paymentId)
      const url = res.data?.data?.invoiceUrl
      if (url) {
        window.open(url, '_blank')
        toast.success('Invoice opened')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not generate invoice')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleResumeUpload = (payment) => {
    const route = getUploadRoute(payment.method)
    if (!route) {
      toast.error('Cannot resume this payment')
      return
    }
    navigate(route, {
      state: {
        paymentId    : payment._id,
        referenceType: payment.referenceType,
        referenceId  : payment.referenceId,
        amount       : payment.amount,
      },
    })
  }

  // KPIs
  const completed = payments.filter((p) => p.status === 'completed')
  const totalPaid = completed.reduce((s, p) => s + (p.amount || 0), 0)
  const pending   = payments.filter((p) =>
    ['pending', 'pending_bank_verification', 'pending_cash'].includes(p.status)
  ).length

  return (
    <DashboardShell>
      <div className="pay-root">
        <div className="pay-page">

          {/* ── Header ── */}
          <div className="pay-header">
            <div>
              <div className="pay-eyebrow">Account</div>
              <h1 className="pay-title">Payment History</h1>
              <p className="pay-subtitle">
                {payments.length} transaction{payments.length !== 1 ? 's' : ''}
                {' · '}
                <strong>Rs {totalPaid.toLocaleString()}</strong> paid
              </p>
            </div>
          </div>

          {/* ── KPI Row ── */}
          {!loading && (
            <div className="pay-kpi-row">
              <div className="pay-kpi">
                <span className="pay-kpi-label">Total Paid</span>
                <span className="pay-kpi-value">
                  Rs {totalPaid.toLocaleString()}
                </span>
                <span className="pay-kpi-sub">
                  {completed.length} completed
                </span>
              </div>
              <div className="pay-kpi">
                <span className="pay-kpi-label">Transactions</span>
                <span className="pay-kpi-value">{payments.length}</span>
                <span className="pay-kpi-sub">All time</span>
              </div>
              <div className="pay-kpi">
                <span className="pay-kpi-label">Pending</span>
                <span className="pay-kpi-value">{pending}</span>
                <span className="pay-kpi-sub">
                  {pending === 0 ? 'All clear' : 'Awaiting action'}
                </span>
              </div>
            </div>
          )}

          {/* ── Filters ── */}
          <div className="pay-filters-wrap">
            <div className="pay-filters">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.value}
                  className={`pay-filter${statusFilter === f.value ? ' is-active' : ''}`}
                  onClick={() => setStatusFilter(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="pay-method-pills">
              {METHOD_FILTERS.map((f) => (
                <button
                  key={f.value}
                  className={`pay-filter pay-btn-sm${methodFilter === f.value ? ' is-active' : ''}`}
                  onClick={() =>
                    setMethodFilter(methodFilter === f.value ? '' : f.value)
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* ── List ── */}
          {loading ? (
            <SkeletonRows />
          ) : payments.length === 0 ? (
            <div className="pay-empty">
              <div className="pay-empty-icon"><ReceiptIcon /></div>
              <div className="pay-empty-title">No payments found</div>
              <div className="pay-empty-desc">
                {statusFilter || methodFilter
                  ? 'Try changing your filters'
                  : 'Your payment history will appear here'
                }
              </div>
              {(statusFilter || methodFilter) && (
                <button
                  className="pay-btn pay-btn-ghost"
                  onClick={() => { setStatusFilter(''); setMethodFilter('') }}
                  style={{ marginTop: 12, height: 34 }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="pay-list">
              {payments.map((p, i) => (
                <div
                  key={p._id}
                  style={{ animationDelay: `${Math.min(i * 30, 300)}ms` }}
                >
                  <PayCard
                    payment={p}
                    onClick={setSelected}
                    onResumeUpload={handleResumeUpload}
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ── Detail Modal ── */}
      {selected && (
        <PayDetailModal
          payment={selected}
          onClose={() => setSelected(null)}
          onDownload={() => handleDownload(selected._id)}
          downloading={downloadingId === selected._id}
        />
      )}
    </DashboardShell>
  )
}

export default PaymentHistory