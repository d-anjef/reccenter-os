import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  getPendingBankTransfersApi,
  verifyBankTransferApi,
  rejectBankTransferApi,
} from '../../payment/services/payment.api'
import {
  getPendingCashApi,
  confirmCashPaymentApi,
  confirmBookingOnlyApi,
  getPaymentDueApi,
} from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'
import ConfirmModal from '../components/ConfirmModal'
import {
  CheckCircleIcon,
  PartyIcon,
  CashIcon,
  CloseIcon,
  EyeIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`
const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—'
const fmtTime = (d) =>
  d
    ? new Date(d).toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

const TABS = [
  { id: 'digital', label: 'eSewa / Khalti / Bank' },
  { id: 'cash', label: 'Cash' },
  { id: 'due', label: 'Payment Due' },
]

const ScreenshotViewer = ({ url, onClose }) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.85)',
      zIndex: 2000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}
    onClick={onClose}
  >
    <img
      src={url}
      alt="Payment proof"
      style={{
        maxWidth: '90vw',
        maxHeight: '85vh',
        objectFit: 'contain',
        borderRadius: 12,
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
      }}
      onClick={(e) => e.stopPropagation()}
    />
    <button
      onClick={onClose}
      style={{
        position: 'absolute',
        top: 20,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: '50%',
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.2)',
        color: '#fff',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CloseIcon />
    </button>
  </div>
)

const DigitalCard = ({ payment, onApprove, onReject, onViewScreenshot }) => {
  const member = payment.memberId
  const method = payment.method
  const methodLabel =
    { esewa: 'eSewa', khalti: 'Khalti', bank_transfer: 'Bank Transfer' }[
      method
    ] || method

  const methodColor = {
    esewa: '#60bb46',
    khalti: '#5C2D91',
    bank_transfer: '#2563eb',
  }[method] || '#0a0a0a'

  return (
    <div className="st-cash-card">
      <div className="st-cash-head">
        <div
          className="st-cash-icon"
          style={{ background: methodColor + '18', color: methodColor }}
        >
          <span style={{ fontSize: 11, fontWeight: 800 }}>
            {methodLabel[0]}
          </span>
        </div>
        <div className="st-cash-meta">
          <strong>{member?.name ?? 'Unknown'}</strong>
          <span>{member?.phone ?? member?.email ?? '—'}</span>
        </div>
        <div className="st-cash-amount">{fmtMoney(payment.amount)}</div>
      </div>

      <div className="st-cash-body">
        <div className="st-cash-row">
          <span>Method</span>
          <strong style={{ color: methodColor }}>{methodLabel}</strong>
        </div>
        {payment.bankName && (
          <div className="st-cash-row">
            <span>Sent from</span>
            <strong>{payment.bankName}</strong>
          </div>
        )}
        {payment.bankReferenceNumber && (
          <div className="st-cash-row">
            <span>Txn ID</span>
            <strong style={{ fontFamily: 'monospace', fontSize: 12 }}>
              {payment.bankReferenceNumber}
            </strong>
          </div>
        )}
        <div className="st-cash-row">
          <span>Submitted</span>
          <strong>
            {fmtDate(payment.createdAt)} {fmtTime(payment.createdAt)}
          </strong>
        </div>
        {payment.bankTransferNotes && (
          <div className="st-cash-row">
            <span>Notes</span>
            <strong>{payment.bankTransferNotes}</strong>
          </div>
        )}
      </div>

      {payment.bankTransferProof && (
        <button
          type="button"
          className="st-btn st-btn-ghost st-btn-full"
          onClick={() => onViewScreenshot(payment.bankTransferProof)}
          style={{ marginBottom: 8 }}
        >
          <EyeIcon />
          View Screenshot
        </button>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button className="st-btn st-btn-danger" onClick={() => onReject(payment)}>
          Reject
        </button>
        <button className="st-btn st-btn-success" onClick={() => onApprove(payment)}>
          <CheckCircleIcon />
          Approve
        </button>
      </div>
    </div>
  )
}
const CashCard = ({ booking, onConfirm, onCollect, variant = 'dual' }) => {
  const amount = booking.remainingAmount ?? booking.totalAmount ?? booking.amountPaid
  const isMembership = booking.bookingType?.includes('membership')
  const isRecurringChild = !!booking.parentBookingId

  const facilityDisplay = isMembership
    ? '🎫 Membership'
    : (booking.facilityId?.name ?? '—')

  const timeDisplay = isMembership
    ? `${booking.membershipDuration ?? 30} days`
    : `${booking.startTime ?? '—'}${booking.endTime ? ` – ${booking.endTime}` : ''}`

  return (
    <div className="st-cash-card">
      {isRecurringChild && (
        <div style={{
          background: '#eef2ff',
          border: '1px solid #c7d2fe',
          borderRadius: 8,
          padding: '6px 10px',
          marginBottom: 10,
          fontSize: 11,
          fontWeight: 700,
          color: '#4338ca',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}>
          🔁 Recurring Series Session
        </div>
      )}

      <div className="st-cash-head">
        <div className="st-cash-icon">
          <CashIcon />
        </div>
        <div className="st-cash-meta">
          <strong>{booking.memberId?.name ?? 'Walk-in'}</strong>
          <span>{booking.memberId?.phone ?? 'No phone'}</span>
        </div>
        <div className="st-cash-amount">{fmtMoney(amount)}</div>
      </div>

      <div className="st-cash-body">
        <div className="st-cash-row">
          <span>{isMembership ? 'Type' : 'Facility'}</span>
          <strong>
            {facilityDisplay}
            {booking.facilityId?.sport && ` · ${booking.facilityId.sport}`}
            {booking.sideLabel && ` · ${booking.sideLabel}`}
          </strong>
        </div>
        <div className="st-cash-row">
          <span>{isMembership ? 'Starts' : 'Date'}</span>
          <strong>{fmtDate(booking.date)}</strong>
        </div>
        <div className="st-cash-row">
          <span>{isMembership ? 'Duration' : 'Time'}</span>
          <strong>{timeDisplay}</strong>
        </div>
        {isRecurringChild && (
          <div className="st-cash-row">
            <span>Series total</span>
            <strong>Rs {(booking.parentBookingId?.totalAmount ?? 0).toLocaleString()}</strong>
          </div>
        )}
      </div>

      {variant === 'dual' && !isRecurringChild ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            className="st-btn st-btn-ghost"
            onClick={() => onConfirm(booking)}
            title="Reserve slot — collect cash later"
          >
            <CheckCircleIcon />
            Confirm Booking
          </button>
          <button
            className="st-btn st-btn-success"
            onClick={() => onCollect(booking)}
            title="Cash received now — fully paid"
          >
            <CashIcon />
            Collect Cash
          </button>
        </div>
      ) : (
        <button
          className="st-btn st-btn-success st-btn-full"
          onClick={() => onCollect(booking)}
        >
          <CashIcon />
          {isRecurringChild ? 'Collect Session Payment' : 'Collect Cash'}
        </button>
      )}
    </div>
  )
}

const PendingPaymentsPage = () => {
  const [activeTab, setActiveTab] = useState('digital')
  const [digital, setDigital] = useState([])
  const [cash, setCash] = useState([])
  const [due, setDue] = useState([])
  const [loading, setLoading] = useState(true)
  const [screenshot, setScreenshot] = useState(null)
  const [approveTarget, setApproveTarget] = useState(null)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [cashAction, setCashAction] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [digRes, cashRes, dueRes] = await Promise.allSettled([
        getPendingBankTransfersApi({ limit: 50 }),
        getPendingCashApi({ limit: 50 }),
        getPaymentDueApi({ limit: 50 }),
      ])

      setDigital(
        digRes.status === 'fulfilled' ? digRes.value.data?.data?.payments ?? [] : []
      )
      setCash(
        cashRes.status === 'fulfilled' ? cashRes.value.data?.data?.bookings ?? [] : []
      )
      setDue(
        dueRes.status === 'fulfilled' ? dueRes.value.data?.data?.bookings ?? [] : []
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleApprove = async () => {
    if (!approveTarget) return
    setActionLoading(true)
    try {
      await verifyBankTransferApi(approveTarget._id)
      toast.success('Payment approved — booking confirmed!')
      setApproveTarget(null)
      load()
    } catch (err) {
      showApiError(err, 'Approval failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!rejectTarget) return
    if (!rejectReason.trim()) return toast.error('Enter a rejection reason')
    setActionLoading(true)
    try {
      await rejectBankTransferApi(rejectTarget._id, rejectReason)
      toast.success('Payment rejected — member notified')
      setRejectTarget(null)
      setRejectReason('')
      load()
    } catch (err) {
      showApiError(err, 'Rejection failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleConfirmBooking = async () => {
    if (!cashAction || cashAction.type !== 'confirm') return
    setActionLoading(true)
    try {
      await confirmBookingOnlyApi(cashAction.booking._id)
      toast.success('Booking confirmed — slot reserved!')
      setCashAction(null)
      load()
    } catch (err) {
      showApiError(err, 'Confirmation failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCollectCash = async () => {
    if (!cashAction || cashAction.type !== 'collect') return
    setActionLoading(true)
    try {
      await confirmCashPaymentApi(cashAction.booking._id)
      toast.success('Cash collected — booking fully paid!')
      setCashAction(null)
      load()
    } catch (err) {
      showApiError(err, 'Collection failed')
    } finally {
      setActionLoading(false)
    }
  }

  const totalDigital = digital.reduce((s, p) => s + p.amount, 0)
  const totalCash = cash.reduce(
    (s, b) => s + (b.remainingAmount ?? b.amountPaid ?? 0),
    0
  )
  const totalDue = due.reduce((s, b) => s + (b.remainingAmount ?? 0), 0)

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Pending Payments</h1>
              <p className="st-subtitle">
                {digital.length + cash.length + due.length} payment
                {digital.length + cash.length + due.length !== 1 ? 's' : ''} need
                attention
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <div className="st-kpi-pill">
                <span className="st-kpi-pill-label">Digital</span>
                <span className="st-kpi-pill-value">{digital.length}</span>
                <span className="st-kpi-pill-amount">{fmtMoney(totalDigital)}</span>
              </div>
              <div className="st-kpi-pill">
                <span className="st-kpi-pill-label">Cash</span>
                <span className="st-kpi-pill-value">{cash.length}</span>
                <span className="st-kpi-pill-amount">{fmtMoney(totalCash)}</span>
              </div>
              <div className="st-kpi-pill">
                <span className="st-kpi-pill-label">Due</span>
                <span className="st-kpi-pill-value">{due.length}</span>
                <span className="st-kpi-pill-amount">{fmtMoney(totalDue)}</span>
              </div>
            </div>
          </div>

          <div className="st-tab-bar">
            {TABS.map((tab) => {
              const count =
                tab.id === 'digital'
                  ? digital.length
                  : tab.id === 'cash'
                  ? cash.length
                  : due.length
              return (
                <button
                  key={tab.id}
                  className={`st-tab${activeTab === tab.id ? ' active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                  {count > 0 && <span className="st-tab-badge">{count}</span>}
                </button>
              )
            })}
          </div>

          {loading ? (
            <div className="st-skeleton-list">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 80}ms`, height: 200 }}
                />
              ))}
            </div>
          ) : activeTab === 'digital' ? (
            digital.length === 0 ? (
              <div className="st-empty">
                <div className="st-empty-icon">
                  <PartyIcon />
                </div>
                <h3>All caught up!</h3>
                <p>No digital payments pending verification</p>
              </div>
            ) : (
              <div className="st-cash-grid">
                {digital.map((payment, i) => (
                  <div
                    key={payment._id}
                    style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                  >
                    <DigitalCard
                      payment={payment}
                      onApprove={setApproveTarget}
                      onReject={setRejectTarget}
                      onViewScreenshot={setScreenshot}
                    />
                  </div>
                ))}
              </div>
            )
          ) : activeTab === 'cash' ? (
            cash.length === 0 ? (
              <div className="st-empty">
                <div className="st-empty-icon">
                  <PartyIcon />
                </div>
                <h3>All caught up!</h3>
                <p>No cash payments pending</p>
              </div>
            ) : (
              <div className="st-cash-grid">
                {cash.map((booking, i) => (
                  <div
                    key={booking._id}
                    style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                  >
                    <CashCard
                      booking={booking}
                      variant="dual"
                      onConfirm={(b) => setCashAction({ booking: b, type: 'confirm' })}
                      onCollect={(b) => setCashAction({ booking: b, type: 'collect' })}
                    />
                  </div>
                ))}
              </div>
            )
          ) : due.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon">
                <PartyIcon />
              </div>
              <h3>All caught up!</h3>
              <p>No outstanding payments to collect</p>
            </div>
          ) : (
            <div className="st-cash-grid">
              {due.map((booking, i) => (
                <div
                  key={booking._id}
                  style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                >
                  <CashCard
                    booking={booking}
                    variant="single"
                    onCollect={(b) => setCashAction({ booking: b, type: 'collect' })}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {screenshot && (
        <ScreenshotViewer url={screenshot} onClose={() => setScreenshot(null)} />
      )}

      {approveTarget && (
        <ConfirmModal
          title="Approve Payment"
          confirmLabel="Approve & Confirm Booking"
          variant="success"
          loading={actionLoading}
          onConfirm={handleApprove}
          onClose={() => setApproveTarget(null)}
        >
          <div className="st-confirm-detail">
            <div className="st-confirm-row">
              <span>Member</span>
              <strong>{approveTarget.memberId?.name ?? '—'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Method</span>
              <strong style={{ textTransform: 'capitalize' }}>
                {approveTarget.method?.replace('_', ' ')}
              </strong>
            </div>
            <div className="st-confirm-total">
              <span>Amount</span>
              <strong>{fmtMoney(approveTarget.amount)}</strong>
            </div>
            <p className="st-confirm-note">
              <CheckCircleIcon />
              This will confirm the booking and notify the member.
            </p>
          </div>
        </ConfirmModal>
      )}

      {rejectTarget && (
        <ConfirmModal
          title="Reject Payment"
          confirmLabel="Reject & Notify Member"
          variant="danger"
          loading={actionLoading}
          onConfirm={handleReject}
          onClose={() => {
            setRejectTarget(null)
            setRejectReason('')
          }}
        >
          <div className="st-confirm-detail">
            <div className="st-confirm-row">
              <span>Member</span>
              <strong>{rejectTarget.memberId?.name ?? '—'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Amount</span>
              <strong>{fmtMoney(rejectTarget.amount)}</strong>
            </div>
            <div
              className="st-confirm-row"
              style={{
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 6,
              }}
            >
              <span>Reason for rejection *</span>
              <textarea
                rows={3}
                placeholder="e.g. Screenshot unclear, amount mismatch…"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid var(--st-border)',
                  fontSize: 13,
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  outline: 'none',
                }}
              />
            </div>
          </div>
        </ConfirmModal>
      )}

      {cashAction?.type === 'confirm' && (
        <ConfirmModal
          title="Confirm Booking"
          confirmLabel="Confirm — Reserve Slot"
          variant="success"
          loading={actionLoading}
          onConfirm={handleConfirmBooking}
          onClose={() => setCashAction(null)}
        >
          <div className="st-confirm-detail">
            <div className="st-confirm-row">
              <span>Member</span>
              <strong>{cashAction.booking.memberId?.name ?? 'Walk-in'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Facility</span>
              <strong>{cashAction.booking.facilityId?.name ?? '—'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Slot</span>
              <strong>
                {fmtDate(cashAction.booking.date)} · {cashAction.booking.startTime}
              </strong>
            </div>
            <div className="st-confirm-total">
              <span>Amount due at venue</span>
              <strong>
                {fmtMoney(
                  cashAction.booking.remainingAmount ?? cashAction.booking.totalAmount
                )}
              </strong>
            </div>
            <p className="st-confirm-note">
              <CheckCircleIcon />
              The slot will be reserved. Member receives a confirmation email plus a
              payment-due reminder. Collect cash when they arrive.
            </p>
          </div>
        </ConfirmModal>
      )}

      {cashAction?.type === 'collect' && (
        <ConfirmModal
          title="Collect Cash Payment"
          confirmLabel={`Collect ${fmtMoney(
            cashAction.booking.remainingAmount ?? cashAction.booking.totalAmount
          )}`}
          variant="success"
          loading={actionLoading}
          onConfirm={handleCollectCash}
          onClose={() => setCashAction(null)}
        >
          <div className="st-confirm-detail">
            <div className="st-confirm-row">
              <span>Member</span>
              <strong>{cashAction.booking.memberId?.name ?? 'Walk-in'}</strong>
            </div>
            <div className="st-confirm-row">
              <span>Facility</span>
              <strong>{cashAction.booking.facilityId?.name ?? '—'}</strong>
            </div>
            <div className="st-confirm-total">
              <span>Cash to collect</span>
              <strong>
                {fmtMoney(
                  cashAction.booking.remainingAmount ?? cashAction.booking.totalAmount
                )}
              </strong>
            </div>
            <p className="st-confirm-note">
              <CheckCircleIcon />
              This will mark the booking as fully paid.
            </p>
          </div>
        </ConfirmModal>
      )}
    </DashboardShell>
  )
}

export default PendingPaymentsPage