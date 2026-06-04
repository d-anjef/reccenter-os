import { useState, useEffect } from 'react'
import { getPaymentMethodsApi } from '../services/payment.api'
import '../payment.styles.css'

const METHOD_META = {
  khalti        : { label: 'Khalti',         desc: 'Pay with Khalti wallet',     icon: '💜', color: 'khalti' },
  esewa         : { label: 'eSewa',          desc: 'Pay with eSewa wallet',      icon: '💚', color: 'esewa'  },
  bank_transfer : { label: 'Bank Transfer',  desc: 'Upload payment proof',       icon: '🏦', color: 'bank'   },
  cash          : { label: 'Pay at Counter', desc: 'Cash payment on arrival',    icon: '💵', color: 'cash'   },
}

const PaymentMethodSelector = ({ value, onChange, showCash = true, dark = false }) => {
  const [methods, setMethods] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPaymentMethodsApi()
      .then((res) => setMethods(res.data?.data))
      .catch(() => setMethods({ cash: true }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className={`pmt-loading ${dark ? 'is-dark' : ''}`}>Loading payment options…</div>
  }

  if (!methods) return null

  // Build list of available methods (using snake_case keys matching backend)
  const available = []
  if (methods.khalti)       available.push('khalti')
  if (methods.esewa)        available.push('esewa')
  if (methods.bankTransfer) available.push('bank_transfer') // API returns camelCase, we use snake_case internally
  if (showCash && methods.cash) available.push('cash')

  if (available.length === 0) {
    return (
      <div className={`pmt-empty ${dark ? 'is-dark' : ''}`}>
        ⚠️ No payment methods are currently available
      </div>
    )
  }

  return (
    <div className={`pmt-selector ${dark ? 'is-dark' : ''}`}>
      {available.map((key) => {
        const meta = METHOD_META[key]
        const isActive = value === key
        return (
          <button
            key={key}
            type="button"
            className={`pmt-option pmt-${meta.color} ${isActive ? 'is-active' : ''}`}
            onClick={() => onChange(key)}
          >
            <span className="pmt-option-icon">{meta.icon}</span>
            <div className="pmt-option-info">
              <span className="pmt-option-label">{meta.label}</span>
              <span className="pmt-option-desc">{meta.desc}</span>
            </div>
            <span className="pmt-option-check">
              {isActive && '✓'}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export default PaymentMethodSelector