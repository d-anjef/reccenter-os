import { useState, useEffect }    from 'react'
import { Link, useSearchParams }  from 'react-router-dom'
import toast                      from 'react-hot-toast'
import { verifyKhaltiApi, verifyEsewaApi, getInvoiceApi } from '../services/payment.api'
import {
  CheckCircleIcon, XCircleIcon,
  DownloadIcon, ReceiptIcon,
} from '../components/PaymentIcons'
import '../payment.styles.css'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmtMethod = (m) => {
  const map = {
    khalti       : 'Khalti',
    esewa        : 'eSewa',
    cash         : 'Cash',
    bank_transfer: 'Bank Transfer',
  }
  return map[m] ?? m
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams()
  const [status,    setStatus]    = useState('verifying')
  const [payment,   setPayment]   = useState(null)
  const [error,     setError]     = useState(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    const verify = async () => {
      const pidx        = searchParams.get('pidx')
      const encodedData = searchParams.get('data')

      try {
        if (pidx) {
          const res = await verifyKhaltiApi(pidx)
          setPayment(res.data?.data?.payment)
          setStatus('success')
        } else if (encodedData) {
          const res = await verifyEsewaApi(encodedData)
          setPayment(res.data?.data?.payment)
          setStatus('success')
        } else {
          // Direct nav — cash/bank transfer
          setStatus('success')
        }
      } catch (err) {
        setStatus('failed')
        setError(err.response?.data?.message || 'Verification failed')
      }
    }
    verify()
  }, [searchParams])

  const handleDownload = async () => {
    if (!payment?._id) return
    setDownloading(true)
    try {
      const res = await getInvoiceApi(payment._id)
      const url = res.data?.data?.invoiceUrl
      if (url) {
        window.open(url, '_blank')
        toast.success('Invoice opened in new tab')
      }
    } catch {
      toast.error('Could not generate invoice')
    } finally {
      setDownloading(false)
    }
  }

  // ── Verifying ──
  if (status === 'verifying') {
    return (
      <div className="payment-result-page">
        <div className="payment-result-card">
          <div className="payment-verify-spinner" />
          <h1 className="payment-result-title">Verifying Payment…</h1>
          <p className="payment-result-desc">
            Please wait while we confirm your payment.
            Do not close this window.
          </p>
        </div>
      </div>
    )
  }

  // ── Failed ──
  if (status === 'failed') {
    return (
      <div className="payment-result-page">
        <div className="payment-result-card">
          <div className="payment-result-icon failed">
            <XCircleIcon />
          </div>
          <h1 className="payment-result-title">Verification Failed</h1>
          <p className="payment-result-desc">{error}</p>
          <div className="payment-result-actions">
            <Link to="/member/bookings" className="pay-btn pay-btn-primary pay-btn-lg">
              View My Bookings
            </Link>
            <Link to="/member/payments" className="pay-btn pay-btn-ghost pay-btn-lg">
              Payment History
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ── Success ──
  return (
    <div className="payment-result-page">
      <div className="payment-result-card">

        <div className="payment-result-icon success">
          <CheckCircleIcon />
        </div>

        <h1 className="payment-result-title">Payment Successful!</h1>
        <p className="payment-result-desc">
          Your payment has been confirmed and a receipt sent to your email.
        </p>

        {/* Payment details */}
        {payment && (
          <div className="payment-result-details">
            <div className="payment-result-row">
              <span>Payment ID</span>
              <strong style={{ fontFamily: 'monospace', fontSize: 12 }}>
                {String(payment._id).slice(-12).toUpperCase()}
              </strong>
            </div>
            <div className="payment-result-row">
              <span>Method</span>
              <strong>{fmtMethod(payment.method)}</strong>
            </div>
            <div className="payment-result-row">
              <span>Amount Paid</span>
              <strong style={{ color: 'var(--pay-green)', fontSize: 15 }}>
                Rs {Number(payment.amount).toLocaleString()}
              </strong>
            </div>
            {payment.gatewayRef && (
              <div className="payment-result-row">
                <span>Reference</span>
                <strong style={{ fontFamily: 'monospace', fontSize: 12 }}>
                  {payment.gatewayRef}
                </strong>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="payment-result-actions">
          <Link to="/member/bookings" className="pay-btn pay-btn-primary pay-btn-lg">
            View My Bookings
          </Link>

          {payment?._id && (
            <button
              type="button"
              className="pay-btn pay-btn-ghost pay-btn-lg"
              onClick={handleDownload}
              disabled={downloading}
            >
              <DownloadIcon />
              {downloading ? 'Generating…' : 'Download Invoice'}
            </button>
          )}

          <Link to="/member/payments" className="pay-btn pay-btn-ghost pay-btn-lg">
            <ReceiptIcon />
            Payment History
          </Link>
        </div>

      </div>
    </div>
  )
}

export default PaymentSuccess