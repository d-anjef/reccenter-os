// client/src/features/billing/components/UpgradePlanModal.jsx

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { upgradeRequestApi } from '../services/upgradeRequest.api'

const PLAN_DETAILS = {
  starter: {
    name: 'Starter',
    price: 3000,
    features: ['3 Facilities', '5 Staff', 'Email Support'],
  },
  pro: {
    name: 'Pro',
    price: 7000,
    features: ['10 Facilities', '15 Staff', 'Analytics', 'Custom Domain', 'Priority Support'],
  },
  enterprise: {
    name: 'Enterprise',
    price: 15000,
    features: ['Unlimited Facilities', 'Unlimited Staff', 'All Pro Features', 'Dedicated Support'],
  },
}

const BANK_ACCOUNTS = [
  {
    bank: 'Nabil Bank',
    accountName: 'RecCenterOS Pvt. Ltd.',
    accountNumber: '0123456789012345',
    branch: 'Kathmandu Main',
  },
  {
    bank: 'NIC Asia Bank',
    accountName: 'RecCenterOS Pvt. Ltd.',
    accountNumber: '9876543210987654',
    branch: 'Lalitpur',
  },
]

export default function UpgradePlanModal({ currentPlan, onClose, onSuccess }) {
  const [step, setStep] = useState(1) // 1 = select plan, 2 = payment + proof
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer')
  const [transactionId, setTransactionId] = useState('')
  const [notes, setNotes] = useState('')
  const [proofFile, setProofFile] = useState(null)
  const [proofPreview, setProofPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  const planOrder = { trial: 0, starter: 1, pro: 2, enterprise: 3 }
  const availablePlans = Object.entries(PLAN_DETAILS).filter(
    ([key]) => planOrder[key] > planOrder[currentPlan]
  )

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB')
      return
    }

    setProofFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setProofPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async () => {
    if (!selectedPlan) return toast.error('Please select a plan')
    if (!transactionId.trim()) return toast.error('Transaction ID is required')
    if (!proofFile) return toast.error('Payment proof is required')

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('requestedPlan', selectedPlan)
      formData.append('paymentMethod', paymentMethod)
      formData.append('transactionId', transactionId.trim())
      formData.append('notes', notes.trim())
      formData.append('proof', proofFile)

      await upgradeRequestApi.submit(formData)
      toast.success('Upgrade request submitted! We\'ll verify within 24 hours.')
      onSuccess()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="upgrade-modal-overlay" onClick={onClose}>
      <div className="upgrade-modal" onClick={(e) => e.stopPropagation()}>
        <div className="upgrade-modal-header">
          <h2>{step === 1 ? 'Select Your Plan' : 'Payment Details'}</h2>
          <button className="upgrade-modal-close" onClick={onClose}>×</button>
        </div>

        {/* ─── STEP 1: Plan Selection ─── */}
        {step === 1 && (
          <div className="upgrade-modal-body">
            <p className="upgrade-modal-hint">
              Choose the plan that fits your business. Pricing is monthly.
            </p>

            {availablePlans.length === 0 ? (
              <div className="upgrade-empty">
                You're already on the highest plan available 🎉
              </div>
            ) : (
              <div className="upgrade-plan-grid">
                {availablePlans.map(([key, plan]) => (
                  <div
                    key={key}
                    className={`upgrade-plan-card ${selectedPlan === key ? 'selected' : ''}`}
                    onClick={() => setSelectedPlan(key)}
                  >
                    <div className="upgrade-plan-name">{plan.name}</div>
                    <div className="upgrade-plan-price">
                      NPR {plan.price.toLocaleString()}
                      <span>/month</span>
                    </div>
                    <ul className="upgrade-plan-features">
                      {plan.features.map((f) => (
                        <li key={f}>✓ {f}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}

            <div className="upgrade-modal-actions">
              <button className="upgrade-btn secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                className="upgrade-btn primary"
                disabled={!selectedPlan}
                onClick={() => setStep(2)}
              >
                Continue to Payment →
              </button>
            </div>
          </div>
        )}

        {/* ─── STEP 2: Payment + Proof ─── */}
        {step === 2 && (
          <div className="upgrade-modal-body">
            <div className="upgrade-summary">
              <span>You're upgrading to:</span>
              <strong style={{ textTransform: 'capitalize' }}>
                {selectedPlan} — NPR {PLAN_DETAILS[selectedPlan].price.toLocaleString()}/month
              </strong>
            </div>

            {/* Payment Method */}
            <div className="upgrade-field">
              <label className="upgrade-label">Payment Method</label>
              <div className="upgrade-method-tabs">
                {['bank_transfer', 'khalti', 'esewa'].map((m) => (
                  <button
                    key={m}
                    className={`upgrade-method-tab ${paymentMethod === m ? 'active' : ''}`}
                    onClick={() => setPaymentMethod(m)}
                    type="button"
                  >
                    {m === 'bank_transfer' ? '🏦 Bank Transfer' :
                     m === 'khalti' ? '💜 Khalti' : '💚 eSewa'}
                  </button>
                ))}
              </div>
            </div>

            {/* Bank Accounts Info */}
            {paymentMethod === 'bank_transfer' && (
              <div className="upgrade-accounts-list">
                <div className="upgrade-accounts-label">Transfer to any account below:</div>
                {BANK_ACCOUNTS.map((acc, i) => (
                  <div key={i} className="upgrade-account-card">
                    <div className="upgrade-account-bank">{acc.bank}</div>
                    <div className="upgrade-account-info">
                      <div><span>Account Name:</span> {acc.accountName}</div>
                      <div><span>Account #:</span> <code>{acc.accountNumber}</code></div>
                      <div><span>Branch:</span> {acc.branch}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {paymentMethod === 'khalti' && (
              <div className="upgrade-qr-section">
                <p>Send NPR {PLAN_DETAILS[selectedPlan].price.toLocaleString()} to:</p>
                <div className="upgrade-account-card">
                  <div className="upgrade-account-bank">Khalti Wallet</div>
                  <div className="upgrade-account-info">
                    <div><span>Number:</span> <code>9841234567</code></div>
                    <div><span>Name:</span> RecCenterOS Pvt. Ltd.</div>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'esewa' && (
              <div className="upgrade-qr-section">
                <p>Send NPR {PLAN_DETAILS[selectedPlan].price.toLocaleString()} to:</p>
                <div className="upgrade-account-card">
                  <div className="upgrade-account-bank">eSewa</div>
                  <div className="upgrade-account-info">
                    <div><span>ID:</span> <code>9841234567</code></div>
                    <div><span>Name:</span> RecCenterOS Pvt. Ltd.</div>
                  </div>
                </div>
              </div>
            )}

            {/* Transaction ID */}
            <div className="upgrade-field">
              <label className="upgrade-label">Transaction ID / Reference Number *</label>
              <input
                type="text"
                className="upgrade-input"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="e.g. TXN123456789"
              />
            </div>

            {/* Proof Upload */}
            <div className="upgrade-field">
              <label className="upgrade-label">Payment Proof (screenshot) *</label>
              <div className="upgrade-upload-box">
                {proofPreview ? (
                  <div className="upgrade-preview-wrapper">
                    <img src={proofPreview} alt="proof" className="upgrade-preview-img" />
                    <button
                      type="button"
                      className="upgrade-remove-btn"
                      onClick={() => { setProofFile(null); setProofPreview(null) }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="upgrade-upload-label">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      hidden
                    />
                    <span className="upgrade-upload-icon">📤</span>
                    <span>Click to upload payment screenshot</span>
                    <small>PNG, JPG up to 5MB</small>
                  </label>
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="upgrade-field">
              <label className="upgrade-label">Notes (optional)</label>
              <textarea
                className="upgrade-textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional details..."
                rows={3}
              />
            </div>

            <div className="upgrade-modal-actions">
              <button
                className="upgrade-btn secondary"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                ← Back
              </button>
              <button
                className="upgrade-btn primary"
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}