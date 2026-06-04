import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getPaymentsApi, getInvoiceApi } from '../services/payment.api'
import '../payment.styles.css'

const METHOD_META = {
  esewa        : { icon: '💚', label: 'eSewa',         bg: '#dcfce7', color: '#166534' },
  khalti       : { icon: '💜', label: 'Khalti',        bg: '#f3e8ff', color: '#6b21a8' },
  cash         : { icon: '💵', label: 'Cash',          bg: '#fef3c7', color: '#92400e' },
  bank_transfer: { icon: '🏦', label: 'Bank Transfer', bg: '#dbeafe', color: '#1e40af' },
}

const STATUS_META = {
  completed: { label: '✓ Completed', cls: 'pay-st-completed' },
  pending: { label: '⏳ Pending', cls: 'pay-st-pending' },
  pending_cash: { label: '💵 Pay at Counter', cls: 'pay-st-pending_cash' },
  pending_bank_verification: { label: '🏦 Awaiting Verification', cls: 'pay-st-pending_bank' },
  failed: { label: '✕ Failed', cls: 'pay-st-failed' },
  rejected: { label: '✕ Rejected', cls: 'pay-st-failed' },
  refunded: { label: '↩ Refunded', cls: 'pay-st-refunded' },
}

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'pending_bank_verification', label: 'Bank Pending' },
  { value: 'failed', label: 'Failed' },
  { value: 'refunded', label: 'Refunded' },
]

const METHOD_FILTERS = [
  { value: '', label: 'All Methods' },
  { value: 'khalti', label: '💜 Khalti' },
  { value: 'esewa', label: '💚 eSewa' },
  { value: 'bank_transfer', label: '🏦 Bank' },
  { value: 'cash', label: '💵 Cash' },
]

const PaymentHistory = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [downloadingId, setDownloadingId] = useState(null)
  const [selectedPayment, setSelectedPayment] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const params = { limit: 50 }
        if (statusFilter) params.status = statusFilter
        if (methodFilter) params.method = methodFilter
        const res = await getPaymentsApi(params)
        setPayments(res.data?.data?.payments || [])
      } catch {
        setPayments([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [statusFilter, methodFilter])

  const handleDownloadInvoice = async (paymentId) => {
    setDownloadingId(paymentId)
    try {
      const res = await getInvoiceApi(paymentId)
      const url = res.data?.data?.invoiceUrl
      if (url) {
        window.open(url, '_blank')
        toast.success('Invoice opened in new tab')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not generate invoice')
    } finally {
      setDownloadingId(null)
    }
  }

  const totalPaid = payments
    .filter((p) => p.status === 'completed')
    .reduce((sum, p) => sum + (p.amount || 0), 0)

  return (
    <DashboardShell>
      <div className="pay-page">
        <div className="pay-header">
          <div>
            <h1 className="pay-title">Payment History</h1>
            <p className="pay-subtitle">
              {payments.length} transaction{payments.length === 1 ? '' : 's'} ·
              <strong> Rs {totalPaid.toLocaleString()}</strong> total paid
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="pay-filters-wrap">
          <div className="pay-filters">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                className={`pay-filter ${statusFilter === f.value ? 'is-active' : ''}`}
                onClick={() => setStatusFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <select
            className="pay-method-select"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            {METHOD_FILTERS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        {/* List */}
        {loading ? (
          <div className="pay-skeleton-list">
            {[1, 2, 3, 4].map((i) => <div key={i} className="pay-skeleton-row" />)}
          </div>
        ) : payments.length === 0 ? (
          <div className="pay-empty">
            <div className="pay-empty-icon">💳</div>
            <h3>No payments found</h3>
            <p>
              {statusFilter || methodFilter
                ? 'Try changing your filters'
                : 'Your payment history will appear here'}
            </p>
          </div>
        ) : (
          <div className="pay-list">
            {payments.map((p) => {
              const method = METHOD_META[p.method] || METHOD_META.cash
              const status = STATUS_META[p.status] || { label: p.status, cls: '' }
              return (
                <div key={p._id} className="pay-card" onClick={() => setSelectedPayment(p)}>
                  <div
                    className="pay-card-icon"
                    style={{ background: method.bg, color: method.color }}
                  >
                    {method.icon}
                  </div>

                  <div className="pay-card-main">
                    <div className="pay-card-top">
                      <strong>{method.label}</strong>
                      <span className="pay-card-date">
                        {new Date(p.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="pay-card-mid">
                      <span className="pay-card-ref-type">{p.referenceType}</span>
                      {p.gatewayRef && (
                        <span className="pay-card-gateway-ref">
                          · {String(p.gatewayRef).slice(0, 16)}…
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pay-card-right">
                    <div className="pay-card-amount">Rs {Number(p.amount).toLocaleString()}</div>
                    <span className={`pay-card-status ${status.cls}`}>{status.label}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Payment Detail Modal */}
        {selectedPayment && (
          <PaymentDetailModal
            payment={selectedPayment}
            onClose={() => setSelectedPayment(null)}
            onDownloadInvoice={() => handleDownloadInvoice(selectedPayment._id)}
            downloading={downloadingId === selectedPayment._id}
          />
        )}
      </div>
    </DashboardShell>
  )
}

const PaymentDetailModal = ({ payment, onClose, onDownloadInvoice, downloading }) => {
  const method = METHOD_META[payment.method] || METHOD_META.cash
  const status = STATUS_META[payment.status] || { label: payment.status, cls: '' }

  return (
    <div className="pay-modal-overlay" onClick={onClose}>
      <div className="pay-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pay-modal-head">
          <h2>Payment Details</h2>
          <button className="pay-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="pay-modal-body">
          <div
            className="pay-modal-icon"
            style={{ background: method.bg, color: method.color }}
          >
            {method.icon}
          </div>
          <div className="pay-modal-amount">Rs {Number(payment.amount).toLocaleString()}</div>
          <span className={`pay-card-status ${status.cls}`}>{status.label}</span>

          <div className="pay-modal-rows">
            <Row label="Payment ID" value={
              <code style={{ fontSize: '0.75rem' }}>
                {String(payment._id).slice(-12).toUpperCase()}
              </code>
            } />
            <Row label="Method" value={method.label} />
            <Row label="Type" value={payment.referenceType} cap />
            <Row label="Date" value={new Date(payment.createdAt).toLocaleString('en-GB')} />
            <Row label="Subtotal" value={`Rs ${(payment.amount - (payment.vatAmount || 0)).toLocaleString()}`} />
            {payment.vatAmount > 0 && (
              <Row label={`VAT (${payment.vatPercent || 13}%)`} value={`Rs ${payment.vatAmount.toLocaleString()}`} />
            )}
            <Row label="Total" value={
              <strong style={{ color: '#0f766e' }}>Rs {payment.amount.toLocaleString()}</strong>
            } />
            {payment.gatewayRef && (
              <Row label="Gateway Ref" value={
                <code style={{ fontSize: '0.75rem' }}>{payment.gatewayRef}</code>
              } />
            )}
            {payment.bankName && (
              <Row label="Bank" value={payment.bankName} />
            )}
            {payment.bankReferenceNumber && (
              <Row label="Bank Ref" value={
                <code style={{ fontSize: '0.75rem' }}>{payment.bankReferenceNumber}</code>
              } />
            )}
            {payment.rejectionReason && (
              <Row label="Rejection Reason" value={
                <span style={{ color: '#dc2626' }}>{payment.rejectionReason}</span>
              } />
            )}
          </div>
        </div>

        <div className="pay-modal-foot">
          <button className="payment-result-btn ghost" onClick={onClose}>
            Close
          </button>
          {payment.status === 'completed' && (
            <button
              className="payment-result-btn primary"
              onClick={onDownloadInvoice}
              disabled={downloading}
            >
              {downloading ? 'Generating…' : '📄 Download Invoice'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

const Row = ({ label, value, cap }) => (
  <div className="pay-modal-row">
    <span className="pay-modal-row-label">{label}</span>
    <span className="pay-modal-row-value" style={cap ? { textTransform: 'capitalize' } : {}}>
      {value}
    </span>
  </div>
)

export default PaymentHistory