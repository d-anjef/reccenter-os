import { useState, useEffect }            from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import toast                              from 'react-hot-toast'
import DashboardShell                     from '../../../components/layout/DashboardShell'
import { initiateQRPaymentApi, uploadQRProofApi } from '../services/payment.api'
import { showApiError }                   from '../../../utils/showApiError'
import {
  ArrowLeftIcon, CopyIcon, CheckIcon,
  UploadIcon, InfoIcon,
} from '../components/PaymentIcons'
import PaymentWindowTimer from '../components/PaymentWindowTimer'
import '../payment.styles.css'

// ─── eSewa brand colors (used inline — not in design system) ──
const ESEWA_GREEN = '#60bb46'

const EsewaQRPayment = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const ctx      = location.state || {}

  const [paymentId,  setPaymentId]  = useState(ctx.paymentId  || null)
  const [payTo,      setPayTo]      = useState(ctx.payTo       || null)
  const [refNote,    setRefNote]    = useState(ctx.referenceNote || '')
  const [amount]                    = useState(ctx.amount      || 0)
  const [windowExpiresAt, setWindowExpiresAt] = useState(ctx.paymentWindowExpiresAt || null)

  const [initing,   setIniting]   = useState(!ctx.paymentId)
  const [uploading, setUploading] = useState(false)
  const [copied,    setCopied]    = useState(null)

  const [transactionId, setTransactionId] = useState('')
  const [notes,         setNotes]         = useState('')
  const [proofFile,     setProofFile]     = useState(null)
  const [proofPreview,  setProofPreview]  = useState(null)

  // ── Initiate if no paymentId passed ──
  useEffect(() => {
    if (paymentId) { setIniting(false); return }
    if (!ctx.bookingId || !ctx.amount) {
      toast.error('Missing booking context')
      navigate('/member/bookings')
      return
    }

    initiateQRPaymentApi({
      referenceType: ctx.referenceType || 'booking',
      referenceId  : ctx.bookingId,
      amount       : ctx.amount,
      method       : 'esewa',
    })
      .then((res) => {
  const d = res.data?.data
  setPaymentId(d.paymentId)
  setPayTo(d.payTo)
  setRefNote(d.referenceNote)
  if (d.paymentWindowExpiresAt) setWindowExpiresAt(d.paymentWindowExpiresAt)
})
      .catch((err) => {
        showApiError(err, 'Could not initiate eSewa payment')
        navigate(-1)
      })
      .finally(() => setIniting(false))
  }, [])

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    toast.success('Copied!')
    setTimeout(() => setCopied(null), 2000)
  }

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) return toast.error('Max 5MB')
    if (!['image/jpeg','image/png','image/webp'].includes(file.type))
      return toast.error('JPEG, PNG or WebP only')
    setProofFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setProofPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!proofFile) return toast.error('Upload your eSewa screenshot')

    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('proof', proofFile)
      if (transactionId) fd.append('transactionId', transactionId)
      if (notes)         fd.append('notes', notes)

      await uploadQRProofApi(paymentId, fd)
      toast.success('Screenshot submitted! Staff will verify shortly.')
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
          <p className="bt-loading-text">Preparing eSewa payment…</p>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                {/* eSewa logo text */}
                <div className="qr-brand-badge" style={{ background: ESEWA_GREEN }}>
                  eSewa
                </div>
                <h1 className="bt-title" style={{ margin: 0 }}>Pay with eSewa</h1>
              </div>
              <p className="bt-subtitle">
                Scan the QR or send to the number below, then upload your screenshot
              </p>
            </div>

            <div className="bt-amount-pill">
              <span className="bt-amount-label">Amount Due</span>
              <span className="bt-amount-value">Rs {amount.toLocaleString()}</span>
            </div>
          </div>

          <div className="bt-steps">

            {/* ══ STEP 1 — Scan & Pay ══ */}
            <div className="bt-step">
              <div className="bt-step-num">1</div>
              <div className="bt-step-body">
                <h2 className="bt-step-title">Scan QR or send to number</h2>
                <p className="bt-step-desc">
                  Open your eSewa app and scan the QR code, or manually enter the number.
                </p>

                {/* QR + Number side by side */}
                <div className="qr-pay-layout">

                  {/* QR Image */}
                  {payTo?.qrImage ? (
                    <div className="qr-image-wrap">
                      <img
                        src={payTo.qrImage}
                        alt="eSewa QR Code"
                        className="qr-image"
                      />
                      <span className="qr-image-label">Scan with eSewa</span>
                    </div>
                  ) : (
                    <div className="qr-image-placeholder">
                      <span>QR not set</span>
                    </div>
                  )}

                  {/* Divider */}
                  <div className="qr-divider">
                    <div className="qr-divider-line" />
                    <span className="qr-divider-text">or</span>
                    <div className="qr-divider-line" />
                  </div>

                  {/* Number */}
                  <div className="qr-number-wrap">
                    <span className="qr-number-label">Send to number</span>
                    {payTo?.name && (
                      <span className="qr-number-name">{payTo.name}</span>
                    )}
                    <button
                      type="button"
                      className="qr-number-copy"
                      onClick={() => handleCopy(payTo?.number, 'number')}
                    >
                      <span className="qr-number-value">{payTo?.number || '—'}</span>
                      <span className="qr-copy-pill">
                        {copied === 'number'
                          ? <><CheckIcon /> Copied</>
                          : <><CopyIcon /> Copy</>
                        }
                      </span>
                    </button>

                    {/* Amount to send */}
                    <div className="qr-send-amount">
                      <span className="qr-send-amount-label">Amount to send</span>
                      <button
                        type="button"
                        className="qr-send-amount-value"
                        onClick={() => handleCopy(String(amount), 'amount')}
                      >
                        Rs {amount.toLocaleString()}
                        <span className="qr-copy-pill" style={{ fontSize: 11 }}>
                          {copied === 'amount'
                            ? <><CheckIcon /> Copied</>
                            : <><CopyIcon /> Copy</>
                          }
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Reference note */}
                {refNote && (
                  <button
                    type="button"
                    className="bt-ref-pill"
                    onClick={() => handleCopy(refNote, 'ref')}
                    style={{ marginTop: 16 }}
                  >
                    <span className="bt-ref-label">Add reference</span>
                    <span className="bt-ref-value">{refNote}</span>
                    <span className="bt-ref-action">
                      {copied === 'ref'
                        ? <><CheckIcon /> Copied</>
                        : <><CopyIcon /> Copy</>
                      }
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* ══ STEP 2 — Upload Screenshot ══ */}
            <form onSubmit={handleSubmit} className="bt-step">
              <div className="bt-step-num">2</div>
              <div className="bt-step-body">
                <h2 className="bt-step-title">Upload payment screenshot</h2>
                <p className="bt-step-desc">
                  Take a screenshot from your eSewa app showing the successful transfer.
                </p>

                {/* Upload zone */}
                <label className={`bt-upload${proofPreview ? ' has-file' : ''}`}>
                  {proofPreview ? (
                    <>
                      <img src={proofPreview} alt="Proof" className="bt-upload-preview" />
                      <span className="bt-upload-change">Click to change</span>
                    </>
                  ) : (
                    <>
                      <div className="bt-upload-icon"><UploadIcon /></div>
                      <span className="bt-upload-title">Upload eSewa screenshot</span>
                      <span className="bt-upload-hint">JPEG, PNG or WebP · max 5MB</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFile}
                    hidden
                  />
                </label>

                {/* Transaction ID */}
                <div className="bt-form-field" style={{ marginBottom: 12 }}>
                  <label>
                    eSewa Transaction ID
                    <span style={{ fontSize: 11, color: 'var(--pay-text-4)', marginLeft: 6 }}>
                      Optional but recommended
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 000A6PV3"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                  />
                </div>

                <div className="bt-form-field" style={{ marginBottom: 0 }}>
                  <label>
                    Notes
                    <span style={{ fontSize: 11, color: 'var(--pay-text-4)', marginLeft: 6 }}>
                      Optional
                    </span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Any additional info…"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="bt-submit"
                  disabled={uploading || !proofFile}
                  style={{ marginTop: 16 }}
                >
                  {uploading ? 'Submitting…' : 'Submit Screenshot'}
                </button>
              </div>
            </form>
          </div>

          {/* ── Info Banner ── */}
          <div className="bt-info">
            <div className="bt-info-title">
              <InfoIcon />
              Verification takes 5–30 minutes
            </div>
            <p className="bt-info-desc">
              Your booking confirms automatically once staff verifies your screenshot.
            </p>
          </div>

        </div>
      </div>
    </DashboardShell>
  )
}

export default EsewaQRPayment