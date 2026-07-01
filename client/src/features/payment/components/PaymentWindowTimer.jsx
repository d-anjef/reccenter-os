import { useState, useEffect } from 'react'

const ClockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
)

const PaymentWindowTimer = ({ expiresAt, onExpire }) => {
  const [remaining, setRemaining] = useState(() =>
    expiresAt ? new Date(expiresAt).getTime() - Date.now() : 0
  )

  useEffect(() => {
    if (!expiresAt) return
    const id = setInterval(() => {
      const left = new Date(expiresAt).getTime() - Date.now()
      setRemaining(left)
      if (left <= 0) {
        clearInterval(id)
        onExpire?.()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [expiresAt, onExpire])

  if (!expiresAt) return null

  const isExpired = remaining <= 0
  const totalSecs = Math.max(0, Math.floor(remaining / 1000))
  const mins = Math.floor(totalSecs / 60)
  const secs = totalSecs % 60
  const isUrgent = remaining < 60000 && remaining > 0

  return (
    <div style={{
      display     : 'flex',
      alignItems  : 'center',
      gap         : 10,
      padding     : '12px 16px',
      background  : isExpired ? '#fee2e2' : isUrgent ? '#fef3c7' : '#f0f9ff',
      border      : `1.5px solid ${isExpired ? '#fca5a5' : isUrgent ? '#fbbf24' : '#7dd3fc'}`,
      borderRadius: 10,
      color       : isExpired ? '#991b1b' : isUrgent ? '#92400e' : '#075985',
      fontSize    : 13,
      fontWeight  : 600,
      marginBottom: 16,
    }}>
      <ClockIcon />
      <span style={{ flex: 1 }}>
        {isExpired
          ? 'Payment window expired — booking will be cancelled'
          : `Complete payment within ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
        }
      </span>
    </div>
  )
}

export default PaymentWindowTimer