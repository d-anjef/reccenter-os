import { useState, useEffect } from 'react'
import { CloseIcon, CheckIcon } from './MembershipIcons.jsx'

const PAYMENT_METHODS = [
  {
    value: 'cash',
    label: 'Cash at Venue',
    description: 'Reserve now, pay at the center',
    icon: '💵',
    color: '#16a34a',
  },
  {
    value: 'esewa',
    label: 'eSewa',
    description: 'Pay instantly via eSewa wallet',
    icon: 'eS',
    color: '#60bb46',
  },
  {
    value: 'khalti',
    label: 'Khalti',
    description: 'Pay instantly via Khalti',
    icon: 'K',
    color: '#5C2D91',
  },
  {
    value: 'bank_transfer',
    label: 'Bank Transfer',
    description: 'Upload payment screenshot for verification',
    icon: '🏦',
    color: '#2563eb',
  },
]

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`

const PurchasePaymentModal = ({ plan, onConfirm, onClose, isLoading }) => {
  const [selectedMethod, setSelectedMethod] = useState('cash')

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !isLoading) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, isLoading])

  const handleSubmit = () => {
    if (!selectedMethod) return
    onConfirm(selectedMethod)
  }

  return (
    <div className="mem-modal-overlay" onClick={isLoading ? undefined : onClose}>
      <div
        className="mem-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 480 }}
      >
        <div className="mem-modal-handle" />

        {/* Header */}
        <div className="mem-modal-head">
          <div>
            <div className="mem-modal-title">Choose Payment</div>
            <div className="mem-modal-subtitle">
              How would you like to pay for {plan?.name}?
            </div>
          </div>
          <button
            className="mem-modal-close"
            onClick={onClose}
            type="button"
            disabled={isLoading}
          >
            <CloseIcon />
          </button>
        </div>

        {/* Body */}
        <div className="mem-modal-body">

          {/* Plan summary */}
          <div
            style={{
              padding      : 16,
              background   : '#fafafa',
              border       : '1px solid #e8e8e8',
              borderRadius : 12,
              marginBottom : 20,
              display      : 'flex',
              justifyContent: 'space-between',
              alignItems   : 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 13, color: '#737373', marginBottom: 2 }}>
                {plan?.planType}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#0a0a0a' }}>
                {plan?.name}
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#0a0a0a' }}>
              {fmtMoney(plan?.price)}
            </div>
          </div>

          {/* Method picker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PAYMENT_METHODS.map((method) => {
              const isSelected = selectedMethod === method.value
              return (
                <button
                  key={method.value}
                  type="button"
                  onClick={() => setSelectedMethod(method.value)}
                  disabled={isLoading}
                  style={{
                    display       : 'flex',
                    alignItems    : 'center',
                    gap           : 14,
                    padding       : 14,
                    background    : isSelected ? '#0a0a0a' : '#fff',
                    color         : isSelected ? '#fff' : '#0a0a0a',
                    border        : isSelected
                      ? '2px solid #0a0a0a'
                      : '1.5px solid #e8e8e8',
                    borderRadius  : 12,
                    cursor        : isLoading ? 'not-allowed' : 'pointer',
                    textAlign     : 'left',
                    transition    : 'all 150ms',
                    opacity       : isLoading ? 0.6 : 1,
                    width         : '100%',
                    fontFamily    : 'inherit',
                  }}
                >
                  {/* Icon badge */}
                  <div
                    style={{
                      width        : 40,
                      height       : 40,
                      borderRadius : 10,
                      background   : isSelected
                        ? 'rgba(255,255,255,0.15)'
                        : method.color + '15',
                      color        : isSelected ? '#fff' : method.color,
                      display      : 'flex',
                      alignItems   : 'center',
                      justifyContent: 'center',
                      fontSize     : 18,
                      fontWeight   : 800,
                      flexShrink   : 0,
                    }}
                  >
                    {method.icon}
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>
                      {method.label}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        opacity : isSelected ? 0.8 : 0.6,
                      }}
                    >
                      {method.description}
                    </div>
                  </div>

                  {/* Check */}
                  {isSelected && (
                    <div
                      style={{
                        width        : 24,
                        height       : 24,
                        borderRadius : '50%',
                        background   : '#fff',
                        color        : '#0a0a0a',
                        display      : 'flex',
                        alignItems   : 'center',
                        justifyContent: 'center',
                        flexShrink   : 0,
                      }}
                    >
                      <CheckIcon />
                    </div>
                  )}
                </button>
              )
            })}
          </div>

          {/* Cash hint */}
          {selectedMethod === 'cash' && (
            <div
              style={{
                marginTop  : 16,
                padding    : 12,
                background : '#fffbeb',
                border     : '1px solid #fde68a',
                borderRadius: 10,
                fontSize   : 12,
                color      : '#92400e',
                lineHeight : 1.5,
              }}
            >
              💡 Your membership will be <strong>pending</strong> until you pay
              at the center. Staff will activate it once payment is collected.
            </div>
          )}

          {/* Online hint */}
          {(selectedMethod === 'esewa' || selectedMethod === 'khalti') && (
            <div
              style={{
                marginTop  : 16,
                padding    : 12,
                background : '#eff6ff',
                border     : '1px solid #bfdbfe',
                borderRadius: 10,
                fontSize   : 12,
                color      : '#1e40af',
                lineHeight : 1.5,
              }}
            >
              💳 You'll be redirected to the {selectedMethod === 'esewa' ? 'eSewa' : 'Khalti'} payment page.
            </div>
          )}

          {/* Bank transfer hint */}
          {selectedMethod === 'bank_transfer' && (
            <div
              style={{
                marginTop  : 16,
                padding    : 12,
                background : '#eff6ff',
                border     : '1px solid #bfdbfe',
                borderRadius: 10,
                fontSize   : 12,
                color      : '#1e40af',
                lineHeight : 1.5,
              }}
            >
              🏦 After confirming, you'll receive bank details. Upload your transfer
              screenshot for staff verification.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mem-modal-foot">
          <button
            type="button"
            className="mem-btn mem-btn-ghost"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
  type="button"
  className="mem-btn mem-btn-primary"
  onClick={handleSubmit}
  disabled={isLoading || !selectedMethod}
  style={{
    minWidth: 160,
    background: '#000',
    color: '#fff',
    border: 'none'
  }}
>
  {isLoading
    ? 'Processing…'
    : `Confirm — ${fmtMoney(plan?.price)}`
  }
</button>
        </div>

      </div>
    </div>
  )
}

export default PurchasePaymentModal