import { useState, useEffect, useCallback } from 'react'
import { toast }             from 'react-hot-toast'
import { upgradeRequestApi } from '../services/upgradeRequest.api'
import {
  CloseIcon, ArrowRightIcon, ArrowLeftIcon,
  BankIcon, WalletIcon, UploadIcon, CopyIcon,
  CheckSmallIcon,
} from './BillingIcons'

// ─── Plans (match Center model enum) ──────────────────────────

const PLAN_DETAILS = {
  basic: {
    name    : 'Basic',
    price   : 3000,
    popular : false,
    features: ['3 Facilities', '5 Staff members', 'Email support', 'Basic reports'],
  },
  pro: {
    name    : 'Pro',
    price   : 7000,
    popular : true,
    features: ['10 Facilities', '15 Staff members', 'Analytics dashboard', 'Custom domain', 'Priority support'],
  },
  enterprise: {
    name    : 'Enterprise',
    price   : 15000,
    popular : false,
    features: ['Unlimited facilities', 'Unlimited staff', 'All Pro features', 'Dedicated support', 'SLA guarantee'],
  },
}

const PLAN_ORDER = { trial: 0, basic: 1, pro: 2, enterprise: 3 }

// ─── Payment config from env ──────────────────────────────────

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Bank',   Icon: BankIcon   },
  { value: 'khalti',        label: 'Khalti', Icon: WalletIcon },
  { value: 'esewa',         label: 'eSewa',  Icon: WalletIcon },
]

const BANK_ACCOUNTS = [
  {
    bank  : import.meta.env.VITE_BANK_NAME           || 'Bank Name',
    name  : import.meta.env.VITE_BANK_ACCOUNT_NAME   || 'Account Name',
    number: import.meta.env.VITE_BANK_ACCOUNT_NUMBER || '0000000000',
    branch: import.meta.env.VITE_BANK_BRANCH         || 'Branch',
  },
]

const DIGITAL_WALLETS = {
  khalti: {
    label  : 'Khalti',
    number : import.meta.env.VITE_KHALTI_NUMBER  || '',
    qrImage: import.meta.env.VITE_KHALTI_QR_URL  || null,
  },
  esewa: {
    label  : 'eSewa',
    number : import.meta.env.VITE_ESEWA_NUMBER   || '',
    qrImage: import.meta.env.VITE_ESEWA_QR_URL   || null,
  },
}

// ─── Copy hook ────────────────────────────────────────────────

const useCopy = () => {
  const [copied, setCopied] = useState(null)
  const copy = useCallback((text, key) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key)
      setTimeout(() => setCopied(null), 2000)
    })
  }, [])
  return { copied, copy }
}

// ─── Plan Card ────────────────────────────────────────────────

const PlanOption = ({ planKey, plan, isSelected, onSelect }) => (
  <div
    className={`b-plan-option${isSelected ? ' selected' : ''}`}
    onClick={() => onSelect(planKey)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onSelect(planKey)}
  >
    {plan.popular && <div className="b-plan-popular">Most Popular</div>}
    <div className="b-plan-option-name">{plan.name}</div>
    <div className="b-plan-option-price">
      <span className="b-plan-option-amount">NPR {plan.price.toLocaleString()}</span>
      <span className="b-plan-option-period">/mo</span>
    </div>
    <ul className="b-plan-option-features">
      {plan.features.map((f) => (
        <li key={f}><CheckSmallIcon />{f}</li>
      ))}
    </ul>
  </div>
)

// ─── Main Modal ───────────────────────────────────────────────

export default function UpgradePlanModal({ currentPlan, onClose, onSuccess }) {
  const [step,          setStep]          = useState(1)
  const [selectedPlan,  setSelectedPlan]  = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer')
  const [transactionId, setTransactionId] = useState('')
  const [notes,         setNotes]         = useState('')
  const [proofFile,     setProofFile]     = useState(null)
  const [proofPreview,  setProofPreview]  = useState(null)
  const [loading,       setLoading]       = useState(false)
  const { copied, copy } = useCopy()

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const availablePlans = Object.entries(PLAN_DETAILS).filter(
    ([key]) => (PLAN_ORDER[key] ?? 0) > (PLAN_ORDER[currentPlan] ?? 0)
  )

  // File handling
  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return toast.error('Upload an image file')
    if (file.size > 5 * 1024 * 1024) return toast.error('Max 5MB')
    setProofFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setProofPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const clearFile = () => {
    setProofFile(null)
    setProofPreview(null)
  }

  // Submit
  const handleSubmit = async () => {
    if (!selectedPlan)         return toast.error('Select a plan')
    if (!transactionId.trim()) return toast.error('Transaction ID is required')
    if (!proofFile)            return toast.error('Payment proof is required')

    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('requestedPlan', selectedPlan)
      fd.append('paymentMethod', paymentMethod)
      fd.append('transactionId', transactionId.trim())
      fd.append('notes', notes.trim())
      fd.append('proof', proofFile)

      await upgradeRequestApi.submit(fd)
      toast.success("Request submitted — we'll verify within 24 hours")
      onSuccess()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  const selectedPlanData = selectedPlan ? PLAN_DETAILS[selectedPlan] : null

  return (
    <div className="b-modal-overlay" onClick={onClose}>
      <div className="b-modal-sheet" onClick={(e) => e.stopPropagation()}>

        {/* Handle */}
        <div className="b-modal-handle" />

        {/* ── Header ── */}
        <div className="b-modal-header">
          <div className="b-modal-title-block">
            <span className="b-modal-title">
              {step === 1 ? 'Choose a Plan' : 'Submit Payment'}
            </span>
            <span className="b-modal-subtitle">
              {step === 1
                ? 'Select the plan that fits your center'
                : `Upgrading to ${selectedPlanData?.name} — NPR ${selectedPlanData?.price.toLocaleString()}/mo`
              }
            </span>
          </div>
          <div className="b-modal-header-right">
            <div className="b-modal-steps">
              <div className={`b-step-dot${step === 1 ? ' active' : ''}`} />
              <div className={`b-step-dot${step === 2 ? ' active' : ''}`} />
            </div>
            <button className="b-modal-close" onClick={onClose} type="button">
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════
            STEP 1 — Plan Selection
        ══════════════════════════════════════════════════════ */}
        {step === 1 && (
          <>
            <div className="b-modal-body">
              {availablePlans.length === 0 ? (
                <div className="b-empty">
                  <div className="b-empty-icon"><CheckSmallIcon /></div>
                  <div className="b-empty-title">You're on the highest plan</div>
                  <div className="b-empty-desc">
                    Enterprise gives you everything. Nothing to upgrade to.
                  </div>
                </div>
              ) : (
                <div className="b-plan-grid">
                  {availablePlans.map(([key, plan]) => (
                    <PlanOption
                      key={key}
                      planKey={key}
                      plan={plan}
                      isSelected={selectedPlan === key}
                      onSelect={setSelectedPlan}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="b-modal-footer">
              <button className="b-btn b-btn-ghost" onClick={onClose}>Cancel</button>
              <div className="b-modal-footer-right">
                <button
                  className="b-btn b-btn-primary"
                  disabled={!selectedPlan || availablePlans.length === 0}
                  onClick={() => setStep(2)}
                >
                  Continue
                  <ArrowRightIcon />
                </button>
              </div>
            </div>
          </>
        )}

        {/* ══════════════════════════════════════════════════════
            STEP 2 — Payment Details
        ══════════════════════════════════════════════════════ */}
        {step === 2 && selectedPlanData && (
          <>
            <div className="b-modal-body">

              {/* Summary */}
              <div className="b-upgrade-summary">
                <span className="b-upgrade-summary-label">Upgrading to</span>
                <span className="b-upgrade-summary-value">
                  {selectedPlanData.name} — NPR {selectedPlanData.price.toLocaleString()}/month
                </span>
              </div>

              {/* ── Payment Method Selector ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="b-section-label">Payment Method</span>
                <div className="b-payment-methods">
                  {PAYMENT_METHODS.map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      className={`b-payment-method-btn${paymentMethod === value ? ' active' : ''}`}
                      onClick={() => setPaymentMethod(value)}
                    >
                      <Icon />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* ── Bank Details ── */}
              {paymentMethod === 'bank_transfer' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="b-section-label">Transfer to</span>
                  {BANK_ACCOUNTS.map((acc, i) => (
                    <div key={i} className="b-account-card">
                      <div className="b-account-header">
                        <span className="b-account-bank">{acc.bank}</span>
                      </div>
                      <div className="b-account-body">
                        <div className="b-account-row">
                          <span className="b-account-row-label">Account Name</span>
                          <span className="b-account-row-value">{acc.name}</span>
                        </div>
                        <div className="b-account-row">
                          <span className="b-account-row-label">Account Number</span>
                          <span className="b-account-row-value mono">{acc.number}</span>
                          <button
                            className="b-copy-btn"
                            onClick={() => copy(acc.number, `acc-${i}`)}
                            type="button"
                          >
                            <CopyIcon />
                            {copied === `acc-${i}` ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                        <div className="b-account-row">
                          <span className="b-account-row-label">Branch</span>
                          <span className="b-account-row-value">{acc.branch}</span>
                        </div>
                        {/* Amount reminder */}
                        <div className="b-account-row" style={{
                          background: 'var(--b-bg-subtle, #f5f5f5)',
                          borderRadius: 8,
                          padding: '8px 12px',
                          marginTop: 4,
                        }}>
                          <span className="b-account-row-label">Transfer exactly</span>
                          <span className="b-account-row-value" style={{
                            fontSize: 16, fontWeight: 800,
                          }}>
                            NPR {selectedPlanData.price.toLocaleString()}
                          </span>
                          <button
                            className="b-copy-btn"
                            onClick={() => copy(String(selectedPlanData.price), 'bank-amount')}
                            type="button"
                          >
                            <CopyIcon />
                            {copied === 'bank-amount' ? 'Copied!' : 'Copy'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── Digital Wallets (eSewa / Khalti) ── */}
              {(paymentMethod === 'khalti' || paymentMethod === 'esewa') && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="b-section-label">
                    Send NPR {selectedPlanData.price.toLocaleString()} to
                  </span>

                  <div className="b-account-card">
                    <div className="b-account-header">
                      <span className="b-account-bank">
                        {DIGITAL_WALLETS[paymentMethod].label}
                      </span>
                    </div>
                    <div className="b-account-body">

                      {/* ── QR Code ── */}
                      {DIGITAL_WALLETS[paymentMethod].qrImage && (
                        <div style={{
                          display      : 'flex',
                          flexDirection: 'column',
                          alignItems   : 'center',
                          padding      : '20px 0',
                          gap          : 10,
                          borderBottom : '1px solid var(--b-border, #e8e8e8)',
                          marginBottom : 8,
                        }}>
                          <img
                            src={DIGITAL_WALLETS[paymentMethod].qrImage}
                            alt={`${DIGITAL_WALLETS[paymentMethod].label} QR Code`}
                            style={{
                              width       : 200,
                              height      : 200,
                              objectFit   : 'contain',
                              borderRadius: 12,
                              border      : '1px solid var(--b-border, #e8e8e8)',
                              padding     : 10,
                              background  : '#ffffff',
                            }}
                          />
                          <span style={{
                            fontSize  : 12,
                            fontWeight: 600,
                            color     : 'var(--b-text-4, #a3a3a3)',
                          }}>
                            Scan with {DIGITAL_WALLETS[paymentMethod].label} app
                          </span>
                        </div>
                      )}

                      {/* ── Number ── */}
                      <div className="b-account-row">
                        <span className="b-account-row-label">
                          {paymentMethod === 'khalti' ? 'Khalti Number' : 'eSewa ID'}
                        </span>
                        <span className="b-account-row-value mono" style={{
                          fontSize: 18, fontWeight: 800, letterSpacing: '0.04em',
                        }}>
                          {DIGITAL_WALLETS[paymentMethod].number}
                        </span>
                        <button
                          className="b-copy-btn"
                          onClick={() => copy(DIGITAL_WALLETS[paymentMethod].number, 'wallet-num')}
                          type="button"
                        >
                          <CopyIcon />
                          {copied === 'wallet-num' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>

                      {/* ── Name ── */}
                      <div className="b-account-row">
                        <span className="b-account-row-label">Name</span>
                        <span className="b-account-row-value">RecCenterOS</span>
                      </div>

                      {/* ── Amount ── */}
                      <div className="b-account-row" style={{
                        background  : 'var(--b-bg-subtle, #f5f5f5)',
                        borderRadius: 8,
                        padding     : '10px 12px',
                        marginTop   : 4,
                      }}>
                        <span className="b-account-row-label">Send exactly</span>
                        <span className="b-account-row-value" style={{
                          fontSize: 18, fontWeight: 800,
                          color   : 'var(--b-text, #0a0a0a)',
                        }}>
                          NPR {selectedPlanData.price.toLocaleString()}
                        </span>
                        <button
                          className="b-copy-btn"
                          onClick={() => copy(String(selectedPlanData.price), 'wallet-amount')}
                          type="button"
                        >
                          <CopyIcon />
                          {copied === 'wallet-amount' ? 'Copied!' : 'Copy'}
                        </button>
                      </div>

                    </div>
                  </div>
                </div>
              )}

              {/* ── Transaction ID ── */}
              <div className="b-field">
                <label className="b-label">
                  Transaction ID / Reference
                  <span className="b-label-required">* Required</span>
                </label>
                <input
                  type="text"
                  className="b-input"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. TXN123456789"
                  autoComplete="off"
                />
              </div>

              {/* ── Proof Upload ── */}
              <div className="b-field">
                <label className="b-label">
                  Payment Screenshot
                  <span className="b-label-required">* Required</span>
                </label>

                <label className={`b-upload-zone${proofPreview ? ' has-file' : ''}`}>
                  {proofPreview ? (
                    <div className="b-preview-wrap">
                      <img
                        src={proofPreview}
                        alt="Payment proof"
                        className="b-preview-img"
                      />
                      <button
                        type="button"
                        className="b-preview-remove"
                        onClick={(e) => { e.preventDefault(); clearFile() }}
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="b-upload-icon"><UploadIcon /></div>
                      <span className="b-upload-title">Click to upload screenshot</span>
                      <span className="b-upload-hint">PNG, JPG up to 5MB</span>
                    </>
                  )}
                  {!proofPreview && (
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFile}
                      hidden
                    />
                  )}
                </label>
              </div>

              {/* ── Notes ── */}
              <div className="b-field">
                <label className="b-label">
                  Notes
                  <span className="b-label-optional">Optional</span>
                </label>
                <textarea
                  className="b-input b-textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional info for our team…"
                  rows={3}
                />
              </div>

            </div>

            {/* Footer */}
            <div className="b-modal-footer">
              <button
                className="b-btn b-btn-ghost"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                <ArrowLeftIcon />
                Back
              </button>
              <div className="b-modal-footer-right">
                <button
                  className="b-btn b-btn-primary"
                  onClick={handleSubmit}
                  disabled={loading}
                  style={{ minWidth: 140 }}
                >
                  {loading ? 'Submitting…' : 'Submit Request'}
                </button>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  )
}