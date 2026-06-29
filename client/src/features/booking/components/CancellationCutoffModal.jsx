import { useState } from 'react'
import toast from 'react-hot-toast'
import { emergencyCancelBookingApi } from '../services/booking.api'

const EMERGENCY_REASONS = [
  'Medical emergency',
  'Family emergency',
  'Weather / transport problem',
  'Team not available',
  'Other',
]

const PhoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
)

const WhatsAppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.464 3.488"/>
  </svg>
)

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

const fmtTime = (date, time) => {
  const d = new Date(`${date}T${time}:00`)
  return d.toLocaleString('en-GB', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit',
  })
}

const CancellationCutoffModal = ({
  booking,
  cutoffInfo,
  onClose,
  onEmergencyCancelled,
}) => {
  const [showEmergencyForm, setShowEmergencyForm] = useState(false)
  const [reason, setReason]                       = useState('')
  const [customReason, setCustomReason]           = useState('')
  const [submitting, setSubmitting]               = useState(false)

  const { cutoffMinutes, centerPhone, centerWhatsApp } = cutoffInfo

  const handleCall = () => {
    if (!centerPhone) return toast.error('Center phone not configured')
    window.location.href = `tel:${centerPhone}`
  }

  const handleWhatsApp = () => {
    if (!centerWhatsApp) return toast.error('Center WhatsApp not configured')
    const message = encodeURIComponent(
      `Hi! I need to cancel my booking for ${fmtTime(booking.date, booking.startTime)}. Please assist.`
    )
    window.open(`https://wa.me/${centerWhatsApp.replace(/\D/g, '')}?text=${message}`, '_blank')
  }

  const handleEmergencySubmit = async () => {
    const finalReason = reason === 'Other' ? customReason.trim() : reason
    if (!finalReason) return toast.error('Please select or describe a reason')

    setSubmitting(true)
    try {
      await emergencyCancelBookingApi(booking._id, finalReason)
      toast.success('Booking cancelled. The owner has been notified.')
      onEmergencyCancelled?.()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Cancellation failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bk-modal-overlay" onClick={submitting ? undefined : onClose}>
      <div className="bk-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>

        <div className="bk-modal-head">
          <div>
            <div className="bk-modal-title">Cancellation Not Available</div>
            <div className="bk-modal-subtitle">
              Your slot starts in less than {cutoffMinutes} minutes
            </div>
          </div>
          <button className="bk-modal-close" onClick={onClose} disabled={submitting}>
            <CloseIcon />
          </button>
        </div>

        <div className="bk-modal-body">

          {!showEmergencyForm ? (
            <>
              <div
                style={{
                  padding     : 16,
                  background  : '#fffbeb',
                  border      : '1px solid #fde68a',
                  borderRadius: 12,
                  marginBottom: 20,
                  fontSize    : 14,
                  color       : '#92400e',
                  lineHeight  : 1.6,
                }}
              >
                Online cancellation is closed within {cutoffMinutes} minutes of slot time.
                Please contact the center directly so they can manage your slot.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <button
                  onClick={handleCall}
                  disabled={!centerPhone}
                  style={{
                    display       : 'flex',
                    alignItems    : 'center',
                    justifyContent: 'center',
                    gap           : 10,
                    padding       : '14px',
                    background    : centerPhone ? '#0a0a0a' : '#e5e5e5',
                    color         : centerPhone ? '#fff' : '#999',
                    border        : 'none',
                    borderRadius  : 12,
                    fontSize      : 15,
                    fontWeight    : 700,
                    cursor        : centerPhone ? 'pointer' : 'not-allowed',
                  }}
                >
                  <PhoneIcon />
                  Call Center {centerPhone ? `· ${centerPhone}` : ''}
                </button>

                <button
                  onClick={handleWhatsApp}
                  disabled={!centerWhatsApp}
                  style={{
                    display       : 'flex',
                    alignItems    : 'center',
                    justifyContent: 'center',
                    gap           : 10,
                    padding       : '14px',
                    background    : centerWhatsApp ? '#25D366' : '#e5e5e5',
                    color         : centerWhatsApp ? '#fff' : '#999',
                    border        : 'none',
                    borderRadius  : 12,
                    fontSize      : 15,
                    fontWeight    : 700,
                    cursor        : centerWhatsApp ? 'pointer' : 'not-allowed',
                  }}
                >
                  <WhatsAppIcon />
                  WhatsApp {centerWhatsApp ? `· ${centerWhatsApp}` : ''}
                </button>

                <div
                  style={{
                    textAlign : 'center',
                    margin    : '12px 0 6px',
                    fontSize  : 12,
                    color     : '#737373',
                  }}
                >
                  — or —
                </div>

                <button
                  onClick={() => setShowEmergencyForm(true)}
                  style={{
                    padding     : '12px',
                    background  : 'transparent',
                    color       : '#dc2626',
                    border      : '1.5px solid #fca5a5',
                    borderRadius: 12,
                    fontSize    : 14,
                    fontWeight  : 600,
                    cursor      : 'pointer',
                  }}
                >
                  Emergency Cancellation
                </button>

                <p style={{ fontSize: 11, color: '#a3a3a3', textAlign: 'center', marginTop: 4 }}>
                  Emergency cancellation may affect your reliability and refund.
                </p>
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 16, fontSize: 14, color: '#404040', lineHeight: 1.6 }}>
                Please tell us why you need to cancel last-minute:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {EMERGENCY_REASONS.map((r) => (
                  <label
                    key={r}
                    style={{
                      display     : 'flex',
                      alignItems  : 'center',
                      gap         : 10,
                      padding     : '10px 12px',
                      background  : reason === r ? '#0a0a0a' : '#fff',
                      color       : reason === r ? '#fff' : '#0a0a0a',
                      border      : `1.5px solid ${reason === r ? '#0a0a0a' : '#e5e5e5'}`,
                      borderRadius: 10,
                      cursor      : 'pointer',
                      fontSize    : 13,
                      fontWeight  : 600,
                    }}
                  >
                    <input
                      type="radio"
                      name="reason"
                      value={r}
                      checked={reason === r}
                      onChange={(e) => setReason(e.target.value)}
                      style={{ accentColor: reason === r ? '#fff' : '#0a0a0a' }}
                    />
                    {r}
                  </label>
                ))}
              </div>

              {reason === 'Other' && (
                <textarea
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Please describe..."
                  rows={3}
                  maxLength={300}
                  style={{
                    width       : '100%',
                    padding     : 12,
                    border      : '1.5px solid #e5e5e5',
                    borderRadius: 10,
                    fontSize    : 14,
                    fontFamily  : 'inherit',
                    resize      : 'vertical',
                    marginBottom: 16,
                  }}
                />
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  onClick={() => setShowEmergencyForm(false)}
                  disabled={submitting}
                  style={{
                    padding     : '12px',
                    background  : '#fff',
                    border      : '1.5px solid #e5e5e5',
                    borderRadius: 10,
                    fontSize    : 14,
                    fontWeight  : 600,
                    cursor      : 'pointer',
                  }}
                >
                  Back
                </button>
                <button
                  onClick={handleEmergencySubmit}
                  disabled={submitting || !reason || (reason === 'Other' && !customReason.trim())}
                  style={{
                    padding     : '12px',
                    background  : '#dc2626',
                    color       : '#fff',
                    border      : 'none',
                    borderRadius: 10,
                    fontSize    : 14,
                    fontWeight  : 700,
                    cursor      : submitting ? 'not-allowed' : 'pointer',
                    opacity     : submitting ? 0.6 : 1,
                  }}
                >
                  {submitting ? 'Cancelling…' : 'Confirm Cancel'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CancellationCutoffModal