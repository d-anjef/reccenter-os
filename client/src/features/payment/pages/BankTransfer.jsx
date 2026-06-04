import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { initiateBankTransferApi, uploadBankProofApi } from '../services/payment.api'
import { showApiError } from '../../../utils/showApiError'
import '../payment.styles.css'

const BankTransferPayment = () => {
  const location = useLocation()
  const navigate = useNavigate()

  // Expected state: { bookingId, amount, referenceType, paymentId?, bankAccounts? }
  const ctx = location.state || {}

  const [paymentId, setPaymentId] = useState(ctx.paymentId || null)
  const [bankAccounts, setBankAccounts] = useState(ctx.bankAccounts || [])
  const [referenceNote, setReferenceNote] = useState(ctx.referenceNote || '')
  const [amount] = useState(ctx.amount || 0)

  const [initing, setIniting] = useState(!ctx.paymentId)
  const [uploading, setUploading] = useState(false)
  const [copied, setCopied] = useState(null)

  // Form state for upload
  const [formData, setFormData] = useState({
    bankName: '',
    referenceNumber: '',
    notes: '',
  })
  const [proofFile, setProofFile] = useState(null)
  const [proofPreview, setProofPreview] = useState(null)

  // If we came here without paymentId, initiate now
  useEffect(() => {
    if (paymentId) return
    if (!ctx.bookingId || !ctx.amount) {
      toast.error('Missing booking context')
      navigate('/member/bookings')
      return
    }

    initiateBankTransferApi({
      referenceType: ctx.referenceType || 'booking',
      referenceId: ctx.bookingId,
      amount: ctx.amount,
    })
      .then((res) => {
        const data = res.data?.data
        setPaymentId(data.paymentId)
        setBankAccounts(data.bankAccounts || [])
        setReferenceNote(data.referenceNote)
      })
      .catch((err) => {
        showApiError(err, 'Could not initiate bank transfer')
        navigate(-1)
      })
      .finally(() => setIniting(false))
  }, [])

  const handleCopy = (text, label) => {
    navigator.clipboard.writeText(text)
    setCopied(label)
    toast.success(`${label} copied!`)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5 MB')
      return
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPEG, PNG, or WebP images allowed')
      return
    }

    setProofFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setProofPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!proofFile) {
      toast.error('Please upload payment proof')
      return
    }
    if (!formData.bankName.trim()) {
      toast.error('Please enter the bank you transferred from')
      return
    }
    if (!formData.referenceNumber.trim()) {
      toast.error('Please enter the bank reference number')
      return
    }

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

  if (initing) {
    return (
      <DashboardShell>
        <div className="bt-loading">
          <div className="bt-spinner" />
          <p>Preparing your bank transfer…</p>
        </div>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell>
      <div className="bt-page">
        {/* Header */}
        <div className="bt-header">
          <div>
            <Link to="/member/bookings" className="bt-back">
              ← Back to bookings
            </Link>
            <h1 className="bt-title">Bank Transfer Payment</h1>
            <p className="bt-subtitle">
              Transfer Rs {amount.toLocaleString()} and upload proof below
            </p>
          </div>
          <div className="bt-amount-pill">
            <span className="bt-amount-label">Amount</span>
            <span className="bt-amount-value">Rs {amount.toLocaleString()}</span>
          </div>
        </div>

        {/* Steps */}
        <div className="bt-steps">
          {/* STEP 1: Bank Accounts */}
          <div className="bt-step">
            <div className="bt-step-num">1</div>
            <div className="bt-step-body">
              <h2 className="bt-step-title">Transfer to any of these accounts</h2>
              <p className="bt-step-desc">
                Use this reference in your transfer description:
              </p>
              <button
                type="button"
                className="bt-ref-pill"
                onClick={() => handleCopy(referenceNote, 'Reference')}
              >
                <span className="bt-ref-label">REFERENCE</span>
                <span className="bt-ref-value">{referenceNote}</span>
                <span className="bt-ref-action">
                  {copied === 'Reference' ? '✓ Copied' : '📋 Copy'}
                </span>
              </button>

              <div className="bt-accounts">
                {bankAccounts.length === 0 ? (
                  <div className="bt-empty-accounts">
                    No bank accounts configured. Contact support.
                  </div>
                ) : (
                  bankAccounts.map((bank, idx) => (
                    <div key={idx} className="bt-account">
                      <div className="bt-account-head">
                        <div className="bt-account-icon">🏦</div>
                        <div>
                          <div className="bt-account-bank">{bank.bankName}</div>
                          {bank.branch && (
                            <div className="bt-account-branch">{bank.branch} Branch</div>
                          )}
                        </div>
                      </div>
                      <div className="bt-account-rows">
                        <div className="bt-account-row">
                          <span className="bt-account-key">Account Name</span>
                          <span className="bt-account-val">{bank.accountName}</span>
                        </div>
                        <div className="bt-account-row">
                          <span className="bt-account-key">Account #</span>
                          <button
                            type="button"
                            className="bt-account-copy"
                            onClick={() => handleCopy(bank.accountNumber, `Account ${idx + 1}`)}
                          >
                            <span>{bank.accountNumber}</span>
                            <span className="bt-copy-icon">
                              {copied === `Account ${idx + 1}` ? '✓' : '📋'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* STEP 2: Upload Proof */}
          <form onSubmit={handleSubmit} className="bt-step">
            <div className="bt-step-num">2</div>
            <div className="bt-step-body">
              <h2 className="bt-step-title">Upload your payment proof</h2>
              <p className="bt-step-desc">
                Screenshot of your bank app showing the successful transfer
              </p>

              {/* File upload */}
              <label className="bt-upload">
                {proofPreview ? (
                  <>
                    <img src={proofPreview} alt="Proof" className="bt-upload-preview" />
                    <span className="bt-upload-change">Click to change image</span>
                  </>
                ) : (
                  <>
                    <div className="bt-upload-icon">📷</div>
                    <strong>Click to upload screenshot</strong>
                    <span>JPEG, PNG or WebP · max 5MB</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  hidden
                />
              </label>

              {/* Bank info */}
              <div className="bt-form-grid">
                <div className="bt-form-field">
                  <label>Bank you transferred from *</label>
                  <input
                    type="text"
                    placeholder="e.g. NIC Asia Bank"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    required
                  />
                </div>
                <div className="bt-form-field">
                  <label>Bank reference number *</label>
                  <input
                    type="text"
                    placeholder="e.g. TXN20250603001"
                    value={formData.referenceNumber}
                    onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="bt-form-field">
                <label>Notes (optional)</label>
                <textarea
                  rows={2}
                  placeholder="Any additional info for the staff…"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <button
                type="submit"
                className="bt-submit"
                disabled={uploading || !proofFile}
              >
                {uploading ? 'Uploading…' : 'Submit Payment Proof'}
              </button>
            </div>
          </form>
        </div>

        {/* Info */}
        <div className="bt-info">
          <strong>⏰ Verification usually takes 5-30 minutes</strong>
          <p>
            Your booking will be confirmed automatically once our team verifies your payment.
            You'll receive an email + SMS notification.
          </p>
        </div>
      </div>
    </DashboardShell>
  )
}

export default BankTransferPayment