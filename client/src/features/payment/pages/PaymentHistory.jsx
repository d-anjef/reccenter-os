import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import '../payment.styles.css'

const METHOD_ICONS = {
  esewa : '💚',
  khalti: '💜',
  cash  : '💵',
}

const STATUS_BADGES = {
  completed   : 'badge-success',
  pending     : 'badge-warning',
  pending_cash: 'badge-warning',
  failed      : 'badge-danger',
  refunded    : 'badge-muted',
}

const PaymentHistory = () => {
  const [payments, setPayments]   = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [methodFilter, setMethodFilter] = useState('')

  useEffect(() => {
    const fetchPayments = async () => {
      setIsLoading(true)
      try {
        const params = { limit: 50 }
        if (statusFilter) params.status = statusFilter
        if (methodFilter) params.method = methodFilter

        const response = await axiosInstance.get('/payments', { params })
        setPayments(response.data?.data?.payments ?? [])
      } catch {
        setPayments([])
      } finally {
        setIsLoading(false)
      }
    }
    fetchPayments()
  }, [statusFilter, methodFilter])

  const statusFilters = ['', 'completed', 'pending', 'pending_cash', 'failed', 'refunded']
  const methodFilters = ['', 'esewa', 'khalti', 'cash']

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Payment History</h1>
      </div>

      {/* Filters */}
      <div className="payment-filters">
        <div className="flex flex-gap-2 flex-wrap">
          {statusFilters.map((s) => (
            <button
              key={s}
              className={'btn btn-sm ' + (statusFilter === s ? 'btn-primary' : 'btn-ghost')}
              onClick={() => setStatusFilter(s)}
            >
              {s ? s.replace('_', ' ') : 'All Status'}
            </button>
          ))}
        </div>
        <div className="flex flex-gap-2" style={{ marginLeft: 'auto' }}>
          {methodFilters.map((m) => (
            <button
              key={m}
              className={'btn btn-sm ' + (methodFilter === m ? 'btn-primary' : 'btn-ghost')}
              onClick={() => setMethodFilter(m)}
            >
              {m ? (METHOD_ICONS[m] + ' ' + m.charAt(0).toUpperCase() + m.slice(1)) : 'All Methods'}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : payments.length > 0 ? (
        <div className="payment-list">
          {payments.map((payment) => (
            <div key={payment._id} className="payment-item">
              <div className={'payment-icon ' + payment.method}>
                {METHOD_ICONS[payment.method] ?? '💳'}
              </div>

              <div className="payment-info">
                <div className="payment-info-top">
                  <span className="payment-ref-type">{payment.referenceType}</span>
                  <span className="payment-date">{formatDate(payment.createdAt)}</span>
                </div>
                <div className="payment-method-label">
                  {payment.method} {payment.gatewayRef ? '• ' + payment.gatewayRef : ''}
                </div>
              </div>

              <div className="payment-amount">
                Rs. {payment.amount?.toLocaleString()}
              </div>

              <div className="payment-status-col">
                <span className={'badge ' + (STATUS_BADGES[payment.status] ?? 'badge-muted')}>
                  {payment.status?.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">💳</div>
          <h3 style={{ color: 'var(--color-text)' }}>No payments found</h3>
          <p className="text-muted text-sm">
            {statusFilter || methodFilter
              ? 'No payments match your filters.'
              : 'No payment records yet.'}
          </p>
        </div>
      )}
    </DashboardShell>
  )
}

export default PaymentHistory