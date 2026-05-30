import { Link }     from 'react-router-dom'
import '../payment.styles.css'

const PaymentSuccess = () => (
  <div className="payment-result-page">
    <div className="payment-result-card">
      <div className="payment-result-icon success">✓</div>
      <h1 className="payment-result-title">Payment Successful!</h1>
      <p className="payment-result-desc">
        Your payment has been processed successfully. A receipt has been sent to your email.
      </p>
      <div className="flex flex-gap-3" style={{ justifyContent: 'center' }}>
        <Link to="/member/bookings" className="btn btn-primary">
          View My Bookings
        </Link>
        <Link to="/member/payments" className="btn btn-ghost">
          Payment History
        </Link>
      </div>
    </div>
  </div>
)

export default PaymentSuccess