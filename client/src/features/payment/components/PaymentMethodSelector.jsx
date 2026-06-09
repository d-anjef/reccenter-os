import { useState, useEffect } from 'react'
import { getPaymentMethodsApi } from '../services/payment.api'
import {
  WalletIcon, BankIcon, CashIcon, AlertIcon,
} from './PaymentIcons'
import '../payment.styles.css'

// ─── Route helper (exported for use in booking flow) ──────────
export const getPaymentRoute = (method) => ({
  esewa        : '/member/payment/esewa',
  khalti       : '/member/payment/khalti',
  bank_transfer: '/member/payment/bank-transfer',
  cash         : '/member/payment/cash',
})[method] || '/member/bookings'

// ─── Method config ────────────────────────────────────────────
const METHOD_CONFIG = {
  khalti: {
    label   : 'Khalti',
    desc    : 'Send to Khalti number · upload screenshot',
    colorCls: 'khalti',
    Icon    : WalletIcon,
  },
  esewa: {
    label   : 'eSewa',
    desc    : 'Scan QR or send to number · upload screenshot',
    colorCls: 'esewa',
    Icon    : WalletIcon,
  },
  bank_transfer: {
    label   : 'Bank Transfer',
    desc    : 'Transfer to bank account · upload screenshot',
    colorCls: 'bank',
    Icon    : BankIcon,
  },
  cash: {
    label   : 'Pay at Counter',
    desc    : 'Pay cash when you arrive',
    colorCls: 'cash',
    Icon    : CashIcon,
  },
}

// ─── Skeleton ─────────────────────────────────────────────────
const MethodSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="pay-skeleton"
        style={{ height: 68, borderRadius: 12, animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)

// ─── Component ────────────────────────────────────────────────
const PaymentMethodSelector = ({
  value,
  onChange,
  showCash = true,
}) => {
  const [methods, setMethods] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPaymentMethodsApi()
      .then((res) => setMethods(res.data?.data))
      .catch(() => setMethods({ cash: true }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <MethodSkeleton />
  if (!methods) return null

  // Build available list from what center has configured
  const available = []
  if (methods.esewa)                    available.push('esewa')
  if (methods.khalti)                   available.push('khalti')
  if (methods.bankTransfer)             available.push('bank_transfer')
  if (showCash && methods.cash)         available.push('cash')

  if (available.length === 0) {
    return (
      <div className="pmt-empty">
        <AlertIcon />
        No payment methods are currently available.
        Please contact the center.
      </div>
    )
  }

  return (
    <div className="pmt-selector">
      {available.map((key) => {
        const cfg      = METHOD_CONFIG[key]
        const isActive = value === key
        const { Icon } = cfg

        return (
          <button
            key={key}
            type="button"
            className={`pmt-option${isActive ? ' is-active' : ''}`}
            onClick={() => onChange(key)}
          >
            <div className={`pmt-option-icon-wrap ${cfg.colorCls}`}>
              <Icon />
            </div>

            <div className="pmt-option-info">
              <span className="pmt-option-label">{cfg.label}</span>
              <span className="pmt-option-desc">{cfg.desc}</span>
            </div>

            <div className="pmt-option-radio" />
          </button>
        )
      })}
    </div>
  )
}

export default PaymentMethodSelector