import { useState }                       from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import toast                              from 'react-hot-toast'
import DashboardShell                     from '../../../components/layout/DashboardShell'
import { ArrowLeftIcon, CashIcon, InfoIcon, CheckCircleIcon } from '../components/PaymentIcons'
import '../payment.styles.css'

const CashPayment = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const ctx      = location.state || {}

  const amount      = ctx.amount   || 0
  const bookingDate = ctx.date     || null
  const startTime   = ctx.startTime || null
  const facility    = ctx.facility  || null

  const [confirmed, setConfirmed] = useState(false)

  const handleConfirm = () => {
    setConfirmed(true)
    toast.success('Booking noted! Please pay at the counter.')
    setTimeout(() => navigate('/member/bookings'), 1800)
  }

  return (
    <DashboardShell>
      <div className="pay-root">
        <div className="bt-page" style={{ maxWidth: 520 }}>

          {/* ── Header ── */}
          <div className="bt-header">
            <div>
              <Link to="/member/bookings" className="bt-back">
                <ArrowLeftIcon />
                Back
              </Link>
              <h1 className="bt-title">Pay at Counter</h1>
              <p className="bt-subtitle">
                Your slot is reserved. Pay when you arrive.
              </p>
            </div>

            <div className="bt-amount-pill">
              <span className="bt-amount-label">Amount Due</span>
              <span className="bt-amount-value">Rs {amount.toLocaleString()}</span>
            </div>
          </div>

          {/* ── Booking Summary ── */}
          <div className="bt-step" style={{ flexDirection: 'column', gap: 0 }}>
            <div className="bt-step-body" style={{ width: '100%' }}>
              <h2 className="bt-step-title">Booking Summary</h2>

              <div style={{
                border       : '1px solid var(--pay-border)',
                borderRadius : 'var(--pay-r-md)',
                overflow     : 'hidden',
                marginTop    : 12,
              }}>
                {[
                  ['Facility',   facility  || '—'],
                  ['Date',       bookingDate ? new Date(bookingDate).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  }) : '—'],
                  ['Time',       startTime  || '—'],
                  ['Amount Due', `Rs ${amount.toLocaleString()}`],
                  ['Pay Method', 'Cash at Counter'],
                ].map(([label, value], i) => (
                  <div key={i} style={{
                    display        : 'flex',
                    justifyContent : 'space-between',
                    padding        : '11px 16px',
                    borderBottom   : i < 4 ? '1px solid var(--pay-border)' : 'none',
                    fontSize       : 13,
                  }}>
                    <span style={{ color: 'var(--pay-text-4)', fontWeight: 500 }}>{label}</span>
                    <strong style={{ color: 'var(--pay-text)' }}>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Cash icon + instructions ── */}
          <div className="bt-step">
            <div className="bt-step-num" style={{ background: 'var(--pay-green)', fontSize: 18 }}>
              <CashIcon />
            </div>
            <div className="bt-step-body">
              <h2 className="bt-step-title">What to do</h2>
              <ol style={{
                margin     : '8px 0 0',
                paddingLeft: 16,
                display    : 'flex',
                flexDirection: 'column',
                gap        : 8,
              }}>
                {[
                  'Your slot is now reserved for you.',
                  'Arrive at the center at your booked time.',
                  'Pay Rs ' + amount.toLocaleString() + ' cash at the front desk.',
                  'Staff will confirm your booking on the spot.',
                ].map((step, i) => (
                  <li key={i} style={{ fontSize: 13, color: 'var(--pay-text-2)', lineHeight: 1.5 }}>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* ── Confirm Button ── */}
          <button
            type="button"
            className="bt-submit"
            onClick={handleConfirm}
            disabled={confirmed}
          >
            {confirmed ? (
              <><CheckCircleIcon /> Confirmed — Redirecting…</>
            ) : (
              'I Understand — Go to My Bookings'
            )}
          </button>

          {/* ── Info ── */}
          <div className="bt-info" style={{ marginTop: 16 }}>
            <div className="bt-info-title">
              <InfoIcon />
              Slot held for 30 minutes
            </div>
            <p className="bt-info-desc">
              If payment is not collected within 30 minutes of your slot start time,
              your booking may be cancelled automatically.
            </p>
          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default CashPayment