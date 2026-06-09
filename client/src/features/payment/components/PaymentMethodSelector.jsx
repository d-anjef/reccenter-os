import { useState, useEffect } from 'react'
import { getPaymentMethodsApi } from '../services/payment.api'
import {
  WalletIcon, BankIcon, CashIcon, AlertIcon,
} from './PaymentIcons'
import '../payment.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const METHOD_CONFIG = {
  khalti: {
    label    : 'Khalti',
    desc     : 'Pay instantly with Khalti wallet',
    colorCls : 'khalti',
    Icon     : WalletIcon,
  },
  esewa: {
    label    : 'eSewa',
    desc     : 'Pay instantly with eSewa wallet',
    colorCls : 'esewa',
    Icon     : WalletIcon,
  },
  bank_transfer: {
    label    : 'Bank Transfer',
    desc     : 'Upload payment screenshot for verification',
    colorCls : 'bank',
    Icon     : BankIcon,
  },
  cash: {
    label    : 'Pay at Counter',
    desc     : 'Pay cash when you arrive',
    colorCls : 'cash',
    Icon     : CashIcon,
  },
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const MethodSkeleton = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {[0,1,2].map((i) => (
      <div
        key={i}
        className="pay-skeleton"
        style={{ height: 68, borderRadius: 12, animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)

// ─── Component ────────────────────────────────────────────────────────────────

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

  // Build available list
  const available = []
  if (methods.khalti)       available.push('khalti')
  if (methods.esewa)        available.push('esewa')
  if (methods.bankTransfer) available.push('bank_transfer')
  if (showCash && methods.cash) available.push('cash')

  if (available.length === 0) {
    return (
      <div className="pmt-empty">
        <AlertIcon />
        No payment methods are currently available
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
            {/* Icon */}
            <div className={`pmt-option-icon-wrap ${cfg.colorCls}`}>
              <Icon />
            </div>

            {/* Info */}
            <div className="pmt-option-info">
              <span className="pmt-option-label">{cfg.label}</span>
              <span className="pmt-option-desc">{cfg.desc}</span>
            </div>

            {/* Radio */}
            <div className="pmt-option-radio" />
          </button>
        )
      })}
    </div>
  )
}

export default PaymentMethodSelector