import { useState, useEffect } from 'react'
import { useParams }           from 'react-router-dom'
import toast                   from 'react-hot-toast'
import {
  getPublicConfirmationApi,
  submitPublicResponseApi,
} from '../services/publicConfirmation.api'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  }) : '—'

const STORAGE_KEY = 'teamConfirmName'

const PublicConfirmationPage = () => {
  const { shareToken } = useParams()

  const [data, setData]             = useState(null)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [name, setName]             = useState(localStorage.getItem(STORAGE_KEY) ?? '')
  const [phone, setPhone]           = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted]   = useState(null)

  useEffect(() => {
    let alive = true
    setLoading(true)
    getPublicConfirmationApi(shareToken)
      .then((res) => { if (alive) setData(res.data?.data) })
      .catch((err) => { if (alive) setError(err.response?.data?.message ?? 'Could not load') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [shareToken])

  const handleRespond = async (status) => {
    if (!name.trim() || name.trim().length < 2) {
      return toast.error('Please enter your name')
    }

    setSubmitting(true)
    try {
      const res = await submitPublicResponseApi(shareToken, {
        name : name.trim(),
        phone: phone.trim() || undefined,
        status,
      })
      localStorage.setItem(STORAGE_KEY, name.trim())
      setSubmitted({ status, respondedAs: res.data?.data?.respondedAs })
      setData((prev) => ({ ...prev, counts: res.data?.data?.counts }))
      toast.success('Response recorded!')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Could not submit response')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={pageWrapStyle}>
        <div style={cardStyle}>
          <div style={{ textAlign: 'center', padding: 40, color: '#737373' }}>Loading…</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div style={pageWrapStyle}>
        <div style={cardStyle}>
          <div style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>😕</div>
            <h2 style={{ margin: '0 0 8px', fontSize: 18, color: '#0a0a0a' }}>{error}</h2>
            <p style={{ margin: 0, fontSize: 13, color: '#737373' }}>
              Ask the captain for a new link.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const booking      = data?.booking
  const facilityName = booking?.facilityId?.name ?? 'the futsal'

  return (
    <div style={pageWrapStyle}>
      <div style={cardStyle}>

        <div style={{
          background: '#0a0a0a', color: '#fff',
          padding: '24px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, opacity: 0.7, letterSpacing: 1, textTransform: 'uppercase' }}>
            Team Confirmation
          </div>
          <h1 style={{ margin: '6px 0 0', fontSize: 22, fontWeight: 800 }}>
            🏟️ {facilityName}
          </h1>
          <div style={{ marginTop: 4, fontSize: 14, opacity: 0.8 }}>
            Captain: {data.captain?.name}
          </div>
        </div>

        <div style={{ padding: 24 }}>

          <div style={{
            background: '#fafafa', border: '1px solid #e5e5e5',
            borderRadius: 12, padding: 16, marginBottom: 20,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#737373', fontSize: 13 }}>Date</span>
              <strong style={{ fontSize: 14 }}>{fmtDate(booking?.date)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0' }}>
              <span style={{ color: '#737373', fontSize: 13 }}>Time</span>
              <strong style={{ fontSize: 14 }}>{booking?.startTime} – {booking?.endTime}</strong>
            </div>
          </div>

          <div style={{
            display: 'flex', gap: 12, marginBottom: 20,
          }}>
            <StatBox label="✅ Yes"   count={data.counts?.yes}   color="#16a34a" />
            <StatBox label="❌ No"    count={data.counts?.no}    color="#dc2626" />
            <StatBox label="❓ Maybe" count={data.counts?.maybe} color="#d97706" />
          </div>

          {submitted ? (
            <div style={{
              padding: 20, textAlign: 'center',
              background: '#dcfce7', border: '2px solid #16a34a',
              borderRadius: 12,
            }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>
                {submitted.status === 'yes' ? '🎉' : submitted.status === 'no' ? '👍' : '🤔'}
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#15803d' }}>
                Thanks, {submitted.respondedAs}!
              </div>
              <div style={{ fontSize: 13, color: '#166534', marginTop: 4 }}>
                Your response is recorded
              </div>
              <button
                onClick={() => setSubmitted(null)}
                style={{
                  marginTop: 12, padding: '8px 16px',
                  background: '#fff', color: '#15803d',
                  border: '1.5px solid #86efac', borderRadius: 8,
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                }}
              >
                Change my response
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Your name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hari Bhandari"
                  style={inputStyle}
                  maxLength={60}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>Phone <span style={{ color: '#a3a3a3' }}>(optional)</span></label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  style={inputStyle}
                  maxLength={20}
                />
              </div>

              <div style={{ fontSize: 14, fontWeight: 700, color: '#0a0a0a', marginBottom: 10 }}>
                Are you playing?
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <ResponseButton
                  onClick={() => handleRespond('yes')}
                  disabled={submitting}
                  bg="#0a0a0a" color="#fff"
                  label="✅ Yes, I'm in"
                />
                <ResponseButton
                  onClick={() => handleRespond('maybe')}
                  disabled={submitting}
                  bg="#fff" color="#0a0a0a" border="1.5px solid #e5e5e5"
                  label="❓ Maybe"
                />
                <ResponseButton
                  onClick={() => handleRespond('no')}
                  disabled={submitting}
                  bg="#fff" color="#dc2626" border="1.5px solid #fca5a5"
                  label="❌ Can't make it"
                />
              </div>
            </>
          )}

          <div style={{
            marginTop: 24, paddingTop: 16,
            borderTop: '1px solid #e5e5e5',
            fontSize: 11, color: '#a3a3a3', textAlign: 'center',
          }}>
            No signup needed — your response goes directly to the captain
          </div>
        </div>
      </div>
    </div>
  )
}

const StatBox = ({ label, count, color }) => (
  <div style={{
    flex: 1, padding: 12, background: '#fff',
    border: `2px solid ${color}`, borderRadius: 10,
    textAlign: 'center',
  }}>
    <div style={{ fontSize: 24, fontWeight: 800, color }}>
      {count ?? 0}
    </div>
    <div style={{ fontSize: 11, fontWeight: 600, color, marginTop: 2 }}>
      {label}
    </div>
  </div>
)

const ResponseButton = ({ onClick, disabled, bg, color, border, label }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    style={{
      padding     : '14px',
      background  : bg,
      color,
      border      : border ?? 'none',
      borderRadius: 12,
      fontSize    : 15,
      fontWeight  : 700,
      cursor      : disabled ? 'not-allowed' : 'pointer',
      opacity     : disabled ? 0.6 : 1,
      width       : '100%',
      fontFamily  : 'inherit',
    }}
  >
    {label}
  </button>
)

const pageWrapStyle = {
  minHeight   : '100vh',
  background  : '#f5f5f5',
  display     : 'flex',
  alignItems  : 'flex-start',
  justifyContent: 'center',
  padding     : '24px 16px',
  fontFamily  : '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
}

const cardStyle = {
  width       : '100%',
  maxWidth    : 480,
  background  : '#fff',
  borderRadius: 16,
  overflow    : 'hidden',
  boxShadow   : '0 4px 20px rgba(0,0,0,0.08)',
}

const labelStyle = {
  display    : 'block',
  fontSize   : 12,
  fontWeight : 700,
  color      : '#525252',
  marginBottom: 6,
  letterSpacing: 0.3,
  textTransform: 'uppercase',
}

const inputStyle = {
  width       : '100%',
  padding     : '12px 14px',
  border      : '1.5px solid #e5e5e5',
  borderRadius: 10,
  fontSize    : 15,
  fontFamily  : 'inherit',
  outline     : 'none',
  boxSizing   : 'border-box',
}

export default PublicConfirmationPage