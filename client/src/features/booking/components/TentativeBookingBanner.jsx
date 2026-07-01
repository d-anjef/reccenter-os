import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router-dom'
import { confirmTentativeBookingApi } from '../services/booking.api'

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
)

const useCountdown = (targetDate) => {
  const [remaining, setRemaining] = useState(() =>
    targetDate ? new Date(targetDate).getTime() - Date.now() : 0
  )

  useEffect(() => {
    if (!targetDate) return
    const id = setInterval(() => {
      setRemaining(new Date(targetDate).getTime() - Date.now())
    }, 1000)
    return () => clearInterval(id)
  }, [targetDate])

  return remaining
}

const formatRemaining = (ms) => {
  if (ms <= 0) return 'Expired'
  const totalMins = Math.floor(ms / 60000)
  const hours = Math.floor(totalMins / 60)
  const mins  = totalMins % 60
  if (hours > 0) return `${hours}h ${mins}m left`
  return `${mins}m left`
}

const TentativeBookingBanner = ({ booking, onConfirmed }) => {
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()
  const remainingMs = useCountdown(booking.tentativeExpiresAt)
  const isExpired   = remainingMs <= 0

  const handleConfirm = async () => {
  setConfirming(true)
  try {
    const res  = await confirmTentativeBookingApi(booking._id)
    const data = res.data?.data ?? {}

    if (data.requiresPayment) {
      toast.success('Confirmed! Complete payment to lock the slot.')

      const route = {
        esewa        : '/member/payment/esewa',
        khalti       : '/member/payment/khalti',
        bank_transfer: '/member/payment/bank-transfer',
      }[data.paymentMethod]

      if (route) {
        navigate(route, {
          state: {
            bookingId    : booking._id,
            referenceType: 'booking',
            amount       : data.amount,
          },
        })
        return
      }
    }

    toast.success('Booking confirmed!')
    onConfirmed?.()
  } catch (err) {
    toast.error(err.response?.data?.message ?? 'Could not confirm booking')
  } finally {
    setConfirming(false)
  }
}

  return (
    <div
      style={{
        background  : isExpired ? '#fee2e2' : '#fffbeb',
        border      : `1.5px solid ${isExpired ? '#fca5a5' : '#fde68a'}`,
        borderRadius: 12,
        padding     : 14,
        display     : 'flex',
        alignItems  : 'center',
        gap         : 12,
        marginTop   : 12,
      }}
    >
      <div style={{ color: isExpired ? '#dc2626' : '#92400e', flexShrink: 0 }}>
        <ClockIcon />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: isExpired ? '#991b1b' : '#92400e' }}>
          {isExpired ? 'Tentative Hold Expired' : 'Tentative Booking — Confirm to Lock'}
        </div>
        <div style={{ fontSize: 12, color: isExpired ? '#7f1d1d' : '#a16207', marginTop: 2 }}>
          {isExpired
            ? 'This slot has been released for others.'
            : `Confirm within ${formatRemaining(remainingMs)} or slot is auto-released.`
          }
        </div>
      </div>

      {!isExpired && (
        <button
          onClick={handleConfirm}
          disabled={confirming}
          style={{
            padding     : '10px 16px',
            background  : '#0a0a0a',
            color       : '#fff',
            border      : 'none',
            borderRadius: 8,
            fontSize    : 13,
            fontWeight  : 700,
            cursor      : confirming ? 'not-allowed' : 'pointer',
            opacity     : confirming ? 0.6 : 1,
            flexShrink  : 0,
          }}
        >
          {confirming
    ? 'Confirming…'
    : booking.paymentMethod === 'cash'
      ? 'Confirm Booking'
      : 'Confirm & Pay'
  }
        </button>
      )}
    </div>
  )
}

export default TentativeBookingBanner