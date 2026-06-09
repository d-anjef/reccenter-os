import { Link, useSearchParams } from 'react-router-dom'
import { XCircleIcon, AlertIcon } from '../components/PaymentIcons'
import '../payment.styles.css'

const PaymentFailed = () => {
  const [searchParams] = useSearchParams()
  const reason = searchParams.get('reason') || 'Payment could not be processed.'

  return (
    <div className="payment-result-page">
      <div className="payment-result-card">

        {/* Icon */}
        <div className="payment-result-icon failed">
          <XCircleIcon />
        </div>

        {/* Title */}
        <h1 className="payment-result-title">Payment Failed</h1>
        <p className="payment-result-desc">{reason}</p>

        {/* Tips */}
        <div className="payment-failed-tips">
          <div className="payment-failed-tips-title">
            <AlertIcon />
            What to do next
          </div>
          <ul>
            <li>Check your account balance and try again</li>
            <li>Try a different method — Khalti, eSewa, or Bank Transfer</li>
            <li>If money was deducted, it will auto-refund within 24 hours</li>
            <li>Contact support if the issue persists</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="payment-result-actions">
          <Link to="/member/book" className="pay-btn pay-btn-primary pay-btn-lg">
            Try Booking Again
          </Link>
          <Link to="/member/dashboard" className="pay-btn pay-btn-ghost pay-btn-lg">
            Go to Dashboard
          </Link>
        </div>

      </div>
    </div>
  )
}

export default PaymentFailed