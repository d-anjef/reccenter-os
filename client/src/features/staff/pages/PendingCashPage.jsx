import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getPendingCashApi, confirmCashPaymentApi } from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import {
  CheckCircleIcon, PartyIcon, CashIcon,
  getFacilityIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

// ─── Cash Card ────────────────────────────────────────────────────────────────

const CashCard = ({ booking: b, onCollect }) => {
  const Icon   = getFacilityIcon(b.facilityId?.type)
  const amount = b.remainingAmount ?? b.amountPaid

  return (
    <div className="st-cash-card">

      {/* Head */}
      <div className="st-cash-head">
        <div className="st-cash-icon">
          <Icon />
        </div>
        <div className="st-cash-meta">
          <strong>{b.memberId?.name ?? 'Walk-in'}</strong>
          <span>{b.memberId?.phone ?? 'No phone'}</span>
        </div>
        <div className="st-cash-amount">{fmtMoney(amount)}</div>
      </div>

      {/* Body */}
      <div className="st-cash-body">
        <div className="st-cash-row">
          <span>Facility</span>
          <strong>{b.facilityId?.name ?? '—'}</strong>
        </div>
        <div className="st-cash-row">
          <span>Date</span>
          <strong>{fmtDate(b.date)}</strong>
        </div>
        <div className="st-cash-row">
          <span>Time</span>
          <strong>
            {b.startTime ?? '—'}
            {b.endTime && ` – ${b.endTime}`}
          </strong>
        </div>
        {b.advancePaid > 0 && (
          <div className="st-cash-row">
            <span>Advance Paid</span>
            <strong className="st-text-success">
              {fmtMoney(b.advancePaid)}
            </strong>
          </div>
        )}
      </div>

      {/* Action */}
      <button
        className="st-btn st-btn-success st-btn-full"
        onClick={() => onCollect(b)}
      >
        <CheckCircleIcon />
        Collect & Confirm
      </button>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const PendingCashPage = () => {
  const [bookings,   setBookings]   = useState([])
  const [loading,    setLoading]    = useState(true)
  const [target,     setTarget]     = useState(null)
  const [confirming, setConfirming] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPendingCashApi({ limit: 50 })
      setBookings(res.data?.data?.bookings ?? [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleConfirm = async () => {
    if (!target) return
    setConfirming(true)
    try {
      await confirmCashPaymentApi(target._id)
      toast.success('Payment confirmed')
      setTarget(null)
      load()
    } catch (err) {
      showApiError(err, 'Failed to confirm payment')
    } finally {
      setConfirming(false)
    }
  }

  const totalPending = bookings.reduce(
    (sum, b) => sum + (b.remainingAmount ?? b.amountPaid ?? 0), 0
  )

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Pending Cash Payments</h1>
              <p className="st-subtitle">
                {bookings.length} booking{bookings.length !== 1 ? 's' : ''} awaiting payment
                {bookings.length > 0 && (
                  <> · <strong>{fmtMoney(totalPending)}</strong> total</>
                )}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 80}ms`, height: 200 }}
                />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><PartyIcon /></div>
              <h3>All caught up!</h3>
              <p>No pending cash payments right now</p>
            </div>
          ) : (
            <div className="st-cash-grid">
              {bookings.map((b, i) => (
                <div
                  key={b._id}
                  style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                >
                  <CashCard
                    booking={b}
                    onCollect={setTarget}
                  />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {target && (
        <ConfirmModal
          title="Confirm Cash Payment"
          confirmLabel={`Collect ${fmtMoney(target.remainingAmount ?? target.amountPaid)}`}
          variant="success"
          loading={confirming}
          onConfirm={handleConfirm}
          onClose={() => setTarget(null)}
        >
          <div className="st-confirm-detail">
            <div className="st-confirm-row">
              <span>Member</span>
              <strong>{target.memberId?.name ?? 'Walk-in'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Facility</span>
              <strong>{target.facilityId?.name ?? '—'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Slot</span>
              <strong>{fmtDate(target.date)} · {target.startTime}</strong>
            </div>

            <div className="st-confirm-total">
              <span>Amount to collect</span>
              <strong>
                {fmtMoney(target.remainingAmount ?? target.amountPaid)}
              </strong>
            </div>

            <p className="st-confirm-note">
              <CheckCircleIcon />
              Have you collected this amount in cash?
            </p>
          </div>
        </ConfirmModal>
      )}
    </DashboardShell>
  )
}

export default PendingCashPage