import { Link }     from 'react-router-dom'
import '../payment.styles.css'

const PaymentFailed = () => (
  <div className="payment-result-page">
    <div className="payment-result-card">
      <div className="payment-result-icon failed">✕</div>
      <h1 className="payment-result-title">Payment Failed</h1>
      <p className="payment-result-desc">
        Your payment could not be processed. No amount has been charged.
        Please try again or use a different payment method.
      </p>
      <div className="flex flex-gap-3" style={{ justifyContent: 'center' }}>
        <Link to="/member/book" className="btn btn-primary">
          Try Again
        </Link>
        <Link to="/member/dashboard" className="btn btn-ghost">
          Go to Dashboard
        </Link>
      </div>
    </div>
  </div>
)

export default PaymentFailed