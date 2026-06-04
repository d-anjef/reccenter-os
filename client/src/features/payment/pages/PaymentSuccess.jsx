import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { verifyKhaltiApi, verifyEsewaApi, getInvoiceApi } from '../services/payment.api'
import '../payment.styles.css'

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('verifying') // verifying | success | failed
  const [payment, setPayment] = useState(null)
  const [error, setError] = useState(null)
  const [downloadingInvoice, setDownloadingInvoice] = useState(false)

  useEffect(() => {
    const verify = async () => {
      const pidx = searchParams.get('pidx')
      const encodedData = searchParams.get('data')

      try {
        if (pidx) {
          // Khalti callback
          const res = await verifyKhaltiApi(pidx)
          setPayment(res.data?.data?.payment)
          setStatus('success')
        } else if (encodedData) {
          // eSewa callback
          const res = await verifyEsewaApi(encodedData)
          setPayment(res.data?.data?.payment)
          setStatus('success')
        } else {
          // No params — likely direct nav after cash/bank transfer
          setStatus('success')
        }
      } catch (err) {
        setStatus('failed')
        setError(err.response?.data?.message || 'Verification failed')
      }
    }
    verify()
  }, [searchParams])

  const handleDownloadInvoice = async () => {
    if (!payment?._id) return
    setDownloadingInvoice(true)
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
      setDownloadingInvoice(false)
    }
  }

  // ─── Verifying state ───────────────────────────
  if (status === 'verifying') {
    return (
      <div className="payment-result-page">
        <div className="payment-result-card">
          <div className="payment-verify-spinner" />
          <h1 className="payment-result-title">Verifying Payment…</h1>
          <p className="payment-result-desc">
            Please wait while we confirm your payment with the gateway.
            Don't close this window.
          </p>
        </div>
      </div>
    )
  }

  // ─── Failed during verification ────────────────
  if (status === 'failed') {
    return (
      <div className="payment-result-page">
        <div className="payment-result-card">
          <div className="payment-result-icon failed">✕</div>
          <h1 className="payment-result-title">Verification Failed</h1>
          <p className="payment-result-desc">{error}</p>
          <div className="payment-result-actions">
            <Link to="/member/bookings" className="payment-result-btn primary">
              View My Bookings
            </Link>
            <Link to="/member/payments" className="payment-result-btn ghost">
              Payment History
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ─── Success ───────────────────────────────────
  return (
    <div className="payment-result-page">
      <div className="payment-result-card">
        <div className="payment-result-icon success">✓</div>
        <h1 className="payment-result-title">Payment Successful!</h1>
        <p className="payment-result-desc">
          Your payment has been processed and a receipt has been sent to your email.
        </p>

        {payment && (
          <div className="payment-result-details">
            <div className="payment-result-row">
              <span>Payment ID</span>
              <strong style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                {String(payment._id).slice(-12).toUpperCase()}
              </strong>
            </div>
            <div className="payment-result-row">
              <span>Method</span>
              <strong style={{ textTransform: 'capitalize' }}>
                {payment.method}
              </strong>
            </div>
            <div className="payment-result-row">
              <span>Amount Paid</span>
              <strong style={{ color: '#059669', fontSize: '1rem' }}>
                Rs {Number(payment.amount).toLocaleString()}
              </strong>
            </div>
            {payment.gatewayRef && (
              <div className="payment-result-row">
                <span>Reference</span>
                <strong style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                  {payment.gatewayRef}
                </strong>
              </div>
            )}
          </div>
        )}

        <div className="payment-result-actions">
          <Link to="/member/bookings" className="payment-result-btn primary">
            View My Bookings
          </Link>
          {payment?._id && (
            <button
              type="button"
              className="payment-result-btn ghost"
              onClick={handleDownloadInvoice}
              disabled={downloadingInvoice}
            >
              {downloadingInvoice ? 'Generating…' : '📄 Download Invoice'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default PaymentSuccess