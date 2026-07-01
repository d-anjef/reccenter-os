import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import {
  previewBroadcastApi,
  sendBroadcastApi,
} from '../services/broadcast.api'

const AUDIENCE_OPTIONS = [
  { value: 'all',          label: 'All Members',            desc: 'Everyone who is approved and active' },
  { value: 'active',       label: 'Active in Last 30 Days', desc: 'Members who booked or checked in recently' },
  { value: 'trusted',      label: 'Trusted Members Only',   desc: 'Members with high reliability score' },
  { value: 'inactive_30d', label: 'Inactive Members',       desc: 'Haven\'t engaged in 30+ days — re-engage them' },
]

const BroadcastPage = () => {
  const navigate = useNavigate()

  const [subject, setSubject]                 = useState('')
  const [message, setMessage]                 = useState('')
  const [audienceFilter, setAudienceFilter]   = useState('all')
  const [channels, setChannels]               = useState({ email: true, push: false })
  const [preview, setPreview]                 = useState(null)
  const [previewLoading, setPreviewLoading]   = useState(false)
  const [sending, setSending]                 = useState(false)
  const [confirmOpen, setConfirmOpen]         = useState(false)

  const loadPreview = useCallback(async () => {
    setPreviewLoading(true)
    try {
      const res = await previewBroadcastApi({ audienceFilter })
      setPreview(res.data?.data)
    } catch {
      setPreview(null)
    } finally {
      setPreviewLoading(false)
    }
  }, [audienceFilter])

  useEffect(() => { loadPreview() }, [loadPreview])

  const handleSend = async () => {
    if (!subject.trim() || subject.trim().length < 3) {
      return toast.error('Subject must be at least 3 characters')
    }
    if (!message.trim() || message.trim().length < 10) {
      return toast.error('Message must be at least 10 characters')
    }
    if (!channels.email && !channels.push) {
      return toast.error('Select at least one channel')
    }

    setSending(true)
    try {
      await sendBroadcastApi({
        subject: subject.trim(),
        message: message.trim(),
        audienceFilter,
        channels,
      })
      toast.success('Broadcast queued! It will send in the background.')
      navigate('/owner/broadcasts')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to send broadcast')
    } finally {
      setSending(false)
      setConfirmOpen(false)
    }
  }

  const targetCount = channels.email ? preview?.email ?? 0 : preview?.push ?? 0

  return (
    <DashboardShell>
      <div style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#737373', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Broadcast
          </div>
          <h1 style={{ margin: '4px 0 6px', fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>
            Send to All Members
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#737373' }}>
            Reach your members with important updates, promotions, or announcements.
          </p>
          <Link
            to="/owner/broadcasts"
            style={{
              display: 'inline-block',
              marginTop: 8,
              fontSize: 13,
              color: '#2563eb',
              textDecoration: 'none',
              fontWeight: 600,
            }}
          >
            ← View History
          </Link>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e5e5e5',
          borderRadius: 16,
          padding: 24,
          marginBottom: 16,
        }}>
          <label style={labelStyle}>Subject *</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Closed tomorrow for tournament"
            maxLength={200}
            style={inputStyle}
          />
          <div style={{ fontSize: 11, color: '#a3a3a3', marginTop: 4, textAlign: 'right' }}>
            {subject.length} / 200
          </div>

          <label style={{ ...labelStyle, marginTop: 20 }}>Message *</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your announcement here... Line breaks and paragraphs are preserved."
            rows={8}
            maxLength={5000}
            style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
          />
          <div style={{ fontSize: 11, color: '#a3a3a3', marginTop: 4, textAlign: 'right' }}>
            {message.length} / 5000
          </div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e5e5e5',
          borderRadius: 16,
          padding: 24,
          marginBottom: 16,
        }}>
          <label style={labelStyle}>Audience</label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {AUDIENCE_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: 14,
                  background: audienceFilter === opt.value ? '#0a0a0a' : '#fafafa',
                  color: audienceFilter === opt.value ? '#fff' : '#0a0a0a',
                  border: `1.5px solid ${audienceFilter === opt.value ? '#0a0a0a' : '#e5e5e5'}`,
                  borderRadius: 12,
                  cursor: 'pointer',
                  transition: 'all 150ms',
                }}
              >
                <input
                  type="radio"
                  name="audience"
                  value={opt.value}
                  checked={audienceFilter === opt.value}
                  onChange={(e) => setAudienceFilter(e.target.value)}
                  style={{ marginTop: 3 }}
                />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{opt.label}</div>
                  <div style={{ fontSize: 12, marginTop: 2, opacity: audienceFilter === opt.value ? 0.8 : 0.6 }}>
                    {opt.desc}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <div style={{
          background: '#fff',
          border: '1px solid #e5e5e5',
          borderRadius: 16,
          padding: 24,
          marginBottom: 16,
        }}>
          <label style={labelStyle}>Channels</label>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <label style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: 14,
              background: channels.email ? '#0a0a0a' : '#fafafa',
              color: channels.email ? '#fff' : '#0a0a0a',
              border: `1.5px solid ${channels.email ? '#0a0a0a' : '#e5e5e5'}`,
              borderRadius: 12,
              cursor: 'pointer',
            }}>
              <input
                type="checkbox"
                checked={channels.email}
                onChange={(e) => setChannels({ ...channels, email: e.target.checked })}
              />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>📧 Email</div>
                <div style={{ fontSize: 11, opacity: 0.7 }}>Detailed message with branding</div>
              </div>
            </label>

            <label style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: 14,
              background: channels.push ? '#0a0a0a' : '#fafafa',
              color: channels.push ? '#fff' : '#0a0a0a',
              border: `1.5px solid ${channels.push ? '#0a0a0a' : '#e5e5e5'}`,
              borderRadius: 12,
              cursor: 'pointer',
            }}>
              <input
                type="checkbox"
                checked={channels.push}
                onChange={(e) => setChannels({ ...channels, push: e.target.checked })}
              />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>🔔 Push</div>
                <div style={{ fontSize: 11, opacity: 0.7 }}>Instant phone notification</div>
              </div>
            </label>
          </div>
        </div>

        <div style={{
          background: '#f5f5f5',
          border: '1px solid #d4d4d4',
          borderRadius: 12,
          padding: 16,
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}>
          <div style={{ fontSize: 32 }}>📊</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0a0a0a' }}>
              {previewLoading ? 'Calculating...' : `${targetCount} recipient${targetCount === 1 ? '' : 's'}`}
            </div>
            <div style={{ fontSize: 12, color: '#737373', marginTop: 2 }}>
              {preview
                ? `${preview.email} can receive email · ${preview.push} can receive push`
                : 'Select audience to see preview'
              }
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => navigate('/owner/dashboard')}
            style={secondaryBtnStyle}
          >
            Cancel
          </button>
          <button
            onClick={() => setConfirmOpen(true)}
            disabled={sending || targetCount === 0 || !subject.trim() || !message.trim()}
            style={{
              ...primaryBtnStyle,
              opacity: (sending || targetCount === 0 || !subject.trim() || !message.trim()) ? 0.5 : 1,
              cursor: (sending || targetCount === 0 || !subject.trim() || !message.trim()) ? 'not-allowed' : 'pointer',
            }}
          >
            {sending ? 'Sending...' : `Send to ${targetCount} members`}
          </button>
        </div>

        {confirmOpen && (
          <div
            onClick={() => setConfirmOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              padding: 20,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#fff',
                borderRadius: 16,
                padding: 24,
                maxWidth: 400,
                width: '100%',
              }}
            >
              <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>
                Send this broadcast?
              </h3>
              <p style={{ margin: '0 0 16px', fontSize: 13, color: '#525252', lineHeight: 1.5 }}>
                This will send <strong>{subject}</strong> to <strong>{targetCount} members</strong> via
                {' '}{[channels.email && 'email', channels.push && 'push'].filter(Boolean).join(' + ')}.
                <br /><br />
                Once sent, it cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => setConfirmOpen(false)}
                  disabled={sending}
                  style={secondaryBtnStyle}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSend}
                  disabled={sending}
                  style={{ ...primaryBtnStyle, background: '#16a34a' }}
                >
                  {sending ? 'Sending...' : 'Confirm & Send'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </DashboardShell>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: 12,
  fontWeight: 700,
  color: '#525252',
  marginBottom: 6,
  letterSpacing: 0.3,
  textTransform: 'uppercase',
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  border: '1.5px solid #e5e5e5',
  borderRadius: 10,
  fontSize: 14,
  fontFamily: 'inherit',
  outline: 'none',
  boxSizing: 'border-box',
}

const primaryBtnStyle = {
  flex: 1,
  padding: '14px',
  background: '#0a0a0a',
  color: '#fff',
  border: 'none',
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

const secondaryBtnStyle = {
  flex: 1,
  padding: '14px',
  background: '#fff',
  color: '#0a0a0a',
  border: '1.5px solid #e5e5e5',
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export default BroadcastPage