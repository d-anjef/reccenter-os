import { useState, useEffect }             from 'react'
import { useLocation, useNavigate, Link }  from 'react-router-dom'
import toast                               from 'react-hot-toast'
import DashboardShell                      from '../../../components/layout/DashboardShell'
import { initiateBankTransferApi, uploadBankProofApi } from '../services/payment.api'
import { showApiError }                    from '../../../utils/showApiError'
import {
  ArrowLeftIcon, CopyIcon, CheckIcon,
  BankIcon, UploadIcon, InfoIcon,
} from '../components/PaymentIcons'
import '../payment.styles.css'
import PaymentWindowTimer from '../components/PaymentWindowTimer'
// ─── Main Component ───────────────────────────────────────────────────────────

const BankTransferPayment = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const ctx      = location.state || {}

  const [paymentId, setPaymentId]       = useState(ctx.paymentId || null)
  const [bankAccounts, setBankAccounts] = useState(ctx.bankAccounts || [])
  const [referenceNote, setReferenceNote] = useState(ctx.referenceNote || '')
  const [amount]                        = useState(ctx.amount || 0)
  const [windowExpiresAt, setWindowExpiresAt] = useState(ctx.paymentWindowExpiresAt || null)

  const [initing, setIniting]     = useState(!ctx.paymentId)
  const [uploading, setUploading] = useState(false)
  const [copied, setCopied]       = useState(null)

  const [formData, setFormData] = useState({
    bankName       : '',
    referenceNumber: '',
    notes          : '',
  })
  const [proofFile, setProofFile]       = useState(null)
  const [proofPreview, setProofPreview] = useState(null)

  // Initiate if no paymentId
  useEffect(() => {
    if (paymentId) { setIniting(false); return }
    if (!ctx.bookingId || !ctx.amount) {
      toast.error('Missing booking context')
      navigate('/member/bookings')
      return
    }

    initiateBankTransferApi({
      referenceType: ctx.referenceType || 'booking',
      referenceId  : ctx.bookingId,
      amount       : ctx.amount,
    })
      .then((res) => {
  const data = res.data?.data
  setPaymentId(data.paymentId)
  setBankAccounts(data.bankAccounts || [])
  setReferenceNote(data.referenceNote)
  if (data.paymentWindowExpiresAt) setWindowExpiresAt(data.paymentWindowExpiresAt)
})
      .catch((err) => {
        showApiError(err, 'Could not initiate bank transfer')
        navigate(-1)
      })
      .finally(() => setIniting(false))
  }, [])

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(null), 2000)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPEG, PNG, or WebP allowed')
      return
    }
    setProofFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setProofPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const clearFile = () => {
    setProofFile(null)
    setProofPreview(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!proofFile)                    return toast.error('Please upload payment proof')
    if (!formData.bankName.trim())     return toast.error('Enter the bank you transferred from')
    if (!formData.referenceNumber.trim()) return toast.error('Enter the bank reference number')

    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('proof', proofFile)
      fd.append('bankName', formData.bankName)
      fd.append('referenceNumber', formData.referenceNumber)
      fd.append('notes', formData.notes)

      await uploadBankProofApi(paymentId, fd)
      toast.success('Proof uploaded! Staff will verify shortly.')
      navigate('/member/bookings')
    } catch (err) {
      showApiError(err, 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  // ── Loading ──
  if (initing) {
    return (
      <DashboardShell>
        <div className="bt-loading">
          <div className="bt-spinner" />
          <p className="bt-loading-text">Preparing your bank transfer…</p>
        </div>
      </DashboardShell>
    )
  }

  const handleExpire = () => {
  toast.error('Payment window expired. Booking cancelled.')
  setTimeout(() => navigate('/member/bookings'), 2000)
}

  return (
    <DashboardShell>
      <div className="pay-root">
        <div className="bt-page">

          {/* ── Header ── */}
          <div className="bt-header">
            {windowExpiresAt && (
  <PaymentWindowTimer
    expiresAt={windowExpiresAt}
    onExpire={handleExpire}
  />
)}
            <div>
              <Link to="/member/bookings" className="bt-back">
                <ArrowLeftIcon />
                Back to bookings
              </Link>
              <h1 className="bt-title">Bank Transfer</h1>
              <p className="bt-subtitle">
                Transfer and upload proof to confirm your booking
              </p>
            </div>

            <div className="bt-amount-pill">
              <span className="bt-amount-label">Amount Due</span>
              <span className="bt-amount-value">
                Rs {amount.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="bt-steps">

            {/* ══ STEP 1 — Transfer ══ */}
            <div className="bt-step">
              <div className="bt-step-num">1</div>
              <div className="bt-step-body">
                <h2 className="bt-step-title">Transfer to any account below</h2>
                <p className="bt-step-desc">
                  Include this reference code in your transfer description so we can match it.
                </p>

                {/* Reference pill */}
                <button
                  type="button"
                  className="bt-ref-pill"
                  onClick={() => handleCopy(referenceNote, 'ref')}
                >
                  <span className="bt-ref-label">Reference</span>
                  <span className="bt-ref-value">{referenceNote || '—'}</span>
                  <span className="bt-ref-action">
                    {copied === 'ref'
                      ? <><CheckIcon /> Copied</>
                      : <><CopyIcon /> Copy</>
                    }
                  </span>
                </button>

                {/* Bank accounts */}
                <div className="bt-accounts">
                  {bankAccounts.length === 0 ? (
                    <div className="bt-empty-accounts">
                      No bank accounts configured. Contact support.
                    </div>
                  ) : (
                    bankAccounts.map((bank, idx) => (
                      <div key={idx} className="bt-account">
                        <div className="bt-account-head">
                          <div className="bt-account-icon">
                            <BankIcon />
                          </div>
                          <div>
                            <div className="bt-account-bank">{bank.bankName}</div>
                            {bank.branch && (
                              <div className="bt-account-branch">
                                {bank.branch} Branch
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="bt-account-rows">
                          <div className="bt-account-row">
                            <span className="bt-account-key">Account Name</span>
                            <span className="bt-account-val">{bank.accountName}</span>
                          </div>
                          <div className="bt-account-row">
                            <span className="bt-account-key">Account No.</span>
                            <button
                              type="button"
                              className="bt-account-copy"
                              onClick={() => handleCopy(bank.accountNumber, `acct-${idx}`)}
                            >
                              <span>{bank.accountNumber}</span>
                              <span className="bt-copy-icon">
                                {copied === `acct-${idx}`
                                  ? <CheckIcon />
                                  : <CopyIcon />
                                }
                              </span>
                            </button>
                          </div>
                          {bank.ifscCode && (
                            <div className="bt-account-row">
                              <span className="bt-account-key">IFSC / SWIFT</span>
                              <span className="bt-account-val">{bank.ifscCode}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* ══ STEP 2 — Upload Proof ══ */}
            <form onSubmit={handleSubmit} className="bt-step">
              <div className="bt-step-num">2</div>
              <div className="bt-step-body">
                <h2 className="bt-step-title">Upload your payment proof</h2>
                <p className="bt-step-desc">
                  Screenshot of your bank app or receipt showing the successful transfer.
                </p>

                {/* Upload zone */}
                <label className={`bt-upload${proofPreview ? ' has-file' : ''}`}>
                  {proofPreview ? (
                    <>
                      <img
                        src={proofPreview}
                        alt="Payment proof"
                        className="bt-upload-preview"
                      />
                      <span className="bt-upload-change">
                        Click to change image
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="bt-upload-icon">
                        <UploadIcon />
                      </div>
                      <span className="bt-upload-title">
                        Click to upload screenshot
                      </span>
                      <span className="bt-upload-hint">
                        JPEG, PNG or WebP · max 5MB
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    hidden
                  />
                </label>

                {/* Bank info form */}
                <div className="bt-form-grid">
                  <div className="bt-form-field">
                    <label>Bank you transferred from *</label>
                    <input
                      type="text"
                      placeholder="e.g. NIC Asia Bank"
                      value={formData.bankName}
                      onChange={(e) =>
                        setFormData({ ...formData, bankName: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="bt-form-field">
                    <label>Bank reference number *</label>
                    <input
                      type="text"
                      placeholder="e.g. TXN20250603001"
                      value={formData.referenceNumber}
                      onChange={(e) =>
                        setFormData({ ...formData, referenceNumber: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="bt-form-field">
                  <label>Notes
                    <span style={{ fontSize: 11, color: 'var(--pay-text-4)', marginLeft: 6 }}>
                      Optional
                    </span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Any additional info for the staff…"
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData({ ...formData, notes: e.target.value })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="bt-submit"
                  disabled={uploading || !proofFile}
                >
                  {uploading
                    ? 'Uploading…'
                    : 'Submit Payment Proof'
                  }
                </button>
              </div>
            </form>

          </div>

          {/* ── Info Banner ── */}
          <div className="bt-info">
            <div className="bt-info-title">
              <InfoIcon />
              Verification usually takes 5–30 minutes
            </div>
            <p className="bt-info-desc">
              Your booking will be confirmed automatically once our staff verifies
              your payment. You'll receive an email notification.
            </p>
          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default BankTransferPayment