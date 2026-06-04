import { Link, useSearchParams } from 'react-router-dom'
import '../payment.styles.css'

const PaymentFailed = () => {
  const [searchParams] = useSearchParams()
  const reason = searchParams.get('reason') || 'Payment could not be processed'

  return (
    <div className="payment-result-page">
      <div className="payment-result-card">
        <div className="payment-result-icon failed">✕</div>
        <h1 className="payment-result-title">Payment Failed</h1>
        <p className="payment-result-desc">{reason}</p>

        <div className="payment-result-details" style={{ background: '#fef2f2', borderLeft: '3px solid #dc2626', paddingLeft: '1.25rem' }}>
          <strong style={{ color: '#991b1b', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>
            What to do next:
          </strong>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.813rem', color: '#7f1d1d', lineHeight: 1.6 }}>
            <li>Check your account balance and try again</li>
            <li>Try a different payment method (Khalti, eSewa, or Bank Transfer)</li>
            <li>If money was deducted, it'll auto-refund within 24 hours</li>
            <li>Contact support if the issue persists</li>
          </ul>
        </div>

        <div className="payment-result-actions">
          <Link to="/member/book" className="payment-result-btn primary">
            Try Booking Again
          </Link>
          <Link to="/member/dashboard" className="payment-result-btn ghost">
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

export default PaymentFailed