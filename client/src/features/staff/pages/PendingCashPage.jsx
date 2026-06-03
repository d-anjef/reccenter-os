import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getPendingCashApi, confirmCashPaymentApi } from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import '../styles/staff.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', swimming: '🏊', gym: '💪', cardio: '🏃', zumba: '💃',
}

const PendingCashPage = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [target, setTarget] = useState(null)
  const [confirming, setConfirming] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await getPendingCashApi({ limit: 50 })
      setBookings(res.data?.data?.bookings || [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleConfirm = async () => {
    if (!target) return
    setConfirming(true)
    try {
      await confirmCashPaymentApi(target._id)
      toast.success('Payment confirmed ✓')
      setTarget(null)
      load()
    } catch (err) {
      showApiError(err, 'Failed to confirm payment')
    } finally {
      setConfirming(false)
    }
  }

  const totalPending = bookings.reduce(
    (sum, b) => sum + (b.remainingAmount || b.amountPaid || 0),
    0
  )

  return (
    <DashboardShell>
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">Pending Cash Payments</h1>
            <p className="st-subtitle">
              {bookings.length} booking{bookings.length === 1 ? '' : 's'} awaiting payment ·{' '}
              <strong>Rs {totalPending}</strong> total
            </p>
          </div>
        </div>

        {loading ? (
          <div className="st-skeleton-list">
            {[1, 2, 3].map((i) => <div key={i} className="st-skeleton-row" />)}
          </div>
        ) : bookings.length === 0 ? (
          <div className="st-empty">
            <div className="st-empty-icon">🎉</div>
            <h3>All caught up!</h3>
            <p>No pending cash payments right now</p>
          </div>
        ) : (
          <div className="st-cash-grid">
            {bookings.map((b) => (
              <div key={b._id} className="st-cash-card">
                <div className="st-cash-head">
                  <div className="st-cash-icon">
                    {FACILITY_ICONS[b.facilityId?.type] || '🏟️'}
                  </div>
                  <div className="st-cash-meta">
                    <strong>{b.memberId?.name || 'Walk-in'}</strong>
                    <span>{b.memberId?.phone || 'No phone'}</span>
                  </div>
                  <div className="st-cash-amount">
                    Rs {b.remainingAmount || b.amountPaid}
                  </div>
                </div>

                <div className="st-cash-body">
                  <div className="st-cash-row">
                    <span>Facility</span>
                    <strong>{b.facilityId?.name}</strong>
                  </div>
                  <div className="st-cash-row">
                    <span>Date</span>
                    <strong>{b.date}</strong>
                  </div>
                  <div className="st-cash-row">
                    <span>Time</span>
                    <strong>{b.startTime} - {b.endTime}</strong>
                  </div>
                  {b.advancePaid > 0 && (
                    <div className="st-cash-row">
                      <span>Advance</span>
                      <strong className="st-text-success">Rs {b.advancePaid}</strong>
                    </div>
                  )}
                </div>

                <button
                  className="st-btn st-btn-success st-btn-full"
                  onClick={() => setTarget(b)}
                >
                  ✓ Collect & Confirm
                </button>
              </div>
            ))}
          </div>
        )}

        {target && (
          <ConfirmModal
            title="Confirm Cash Payment"
            confirmLabel={`Collect Rs ${target.remainingAmount || target.amountPaid}`}
            variant="success"
            loading={confirming}
            onConfirm={handleConfirm}
            onClose={() => setTarget(null)}
          >
            <div className="st-confirm-detail">
              <div className="st-confirm-row">
                <span>Member</span>
                <strong>{target.memberId?.name || 'Walk-in'}</strong>
              </div>
              <div className="st-confirm-row">
                <span>Facility</span>
                <strong>{target.facilityId?.name}</strong>
              </div>
              <div className="st-confirm-row">
                <span>Slot</span>
                <strong>{target.date} · {target.startTime}</strong>
              </div>
              <div className="st-confirm-total">
                <span>Amount to collect</span>
                <strong>Rs {target.remainingAmount || target.amountPaid}</strong>
              </div>
              <p className="st-confirm-note">
                ✓ Have you collected this amount in cash from the member?
              </p>
            </div>
          </ConfirmModal>
        )}
      </div>
    </DashboardShell>
  )
}

export default PendingCashPage