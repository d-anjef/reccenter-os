import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  createTeamConfirmationApi,
  getTeamConfirmationApi,
  removeTeamResponseApi,
} from '../services/booking.api'

const UsersIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
)

const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
)

const WhatsAppIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0 0 20.464 3.488"/>
  </svg>
)

const TeamConfirmationCard = ({ booking, onUpdated }) => {
  const [confirmation, setConfirmation] = useState(null)
  const [loading, setLoading]           = useState(true)
  const [creating, setCreating]         = useState(false)
  const [copied, setCopied]             = useState(false)

  useEffect(() => {
    let alive = true
    getTeamConfirmationApi(booking._id)
      .then((res) => { if (alive) setConfirmation(res.data?.data) })
      .catch(() => { if (alive) setConfirmation(null) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [booking._id])

  const buildShareUrl = (token) => {
    const origin = window.location.origin
    return `${origin}/c/${token}`
  }

  const handleCreate = async () => {
    setCreating(true)
    try {
      const res = await createTeamConfirmationApi(booking._id, 10)
      const created = res.data?.data
      const reloadRes = await getTeamConfirmationApi(booking._id)
      setConfirmation(reloadRes.data?.data)
      toast.success('Share link ready!')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Could not create link')
    } finally {
      setCreating(false)
    }
  }

  const handleCopy = () => {
    const url = buildShareUrl(confirmation.shareToken)
    navigator.clipboard.writeText(url)
    setCopied(true)
    toast.success('Link copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleWhatsAppShare = () => {
    const url = buildShareUrl(confirmation.shareToken)
    const facility = booking.facilityId?.name ?? 'futsal'
    const message = encodeURIComponent(
      `🏟️ ${facility}\n${booking.date} · ${booking.startTime}\n\nConfirm if you're playing:\n${url}`
    )
    window.open(`https://wa.me/?text=${message}`, '_blank')
  }

  const handleRefresh = async () => {
    try {
      const res = await getTeamConfirmationApi(booking._id)
      setConfirmation(res.data?.data)
    } catch { /* noop */ }
  }

  const handleRemoveResponse = async (responseId) => {
    if (!window.confirm('Remove this response?')) return
    try {
      await removeTeamResponseApi(confirmation._id, responseId)
      await handleRefresh()
      toast.success('Response removed')
    } catch {
      toast.error('Could not remove')
    }
  }

  if (loading) return null

  if (!confirmation) {
    return (
      <div style={cardStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <UsersIcon />
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Team Confirmation</h3>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: 13, color: '#737373', lineHeight: 1.5 }}>
          Share a quick link in your WhatsApp group so teammates can confirm without making an account.
        </p>
        <button
          onClick={handleCreate}
          disabled={creating}
          style={primaryBtnStyle}
        >
          {creating ? 'Creating link…' : '📲 Create Share Link'}
        </button>
      </div>
    )
  }

  const { counts, responses, shareToken, _id } = confirmation
  const totalResponses = (counts?.yes ?? 0) + (counts?.no ?? 0) + (counts?.maybe ?? 0)

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <UsersIcon />
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Team Confirmations</h3>
        </div>
        <button
          onClick={handleRefresh}
          style={{
            background: 'transparent', border: 'none',
            color: '#737373', fontSize: 12, cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          ↻ Refresh
        </button>
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 8, marginBottom: 14,
      }}>
        <CountTile label="Yes"   count={counts.yes}   color="#16a34a" />
        <CountTile label="Maybe" count={counts.maybe} color="#d97706" />
        <CountTile label="No"    count={counts.no}    color="#dc2626" />
      </div>

      <div style={{
        background: '#fafafa', border: '1px solid #e5e5e5',
        borderRadius: 10, padding: 10, marginBottom: 12,
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <div style={{
          flex: 1, fontFamily: 'monospace', fontSize: 12,
          color: '#525252', overflow: 'hidden', textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {buildShareUrl(shareToken)}
        </div>
        <button
          onClick={handleCopy}
          style={iconBtnStyle}
          title="Copy link"
        >
          <CopyIcon /> {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <button
        onClick={handleWhatsAppShare}
        style={{
          ...primaryBtnStyle,
          background: '#25D366',
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <WhatsAppIcon /> Share via WhatsApp
      </button>

      {totalResponses > 0 && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#525252', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.3 }}>
            Responses ({totalResponses})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {responses.map((r) => (
              <div key={r._id} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 10px', background: '#fafafa',
                borderRadius: 8, fontSize: 13,
              }}>
                <span style={{
                  fontSize: 16,
                  width: 22, textAlign: 'center',
                }}>
                  {r.status === 'yes' ? '✅' : r.status === 'no' ? '❌' : '❓'}
                </span>
                <span style={{ flex: 1, color: '#0a0a0a', fontWeight: 600 }}>{r.name}</span>
                <button
                  onClick={() => handleRemoveResponse(r._id)}
                  style={{
                    background: 'transparent', border: 'none',
                    color: '#a3a3a3', cursor: 'pointer',
                    fontSize: 18, padding: '0 6px',
                  }}
                  title="Remove"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const CountTile = ({ label, count, color }) => (
  <div style={{
    padding: 12, background: '#fff',
    border: `2px solid ${color}`, borderRadius: 10,
    textAlign: 'center',
  }}>
    <div style={{ fontSize: 22, fontWeight: 800, color }}>{count}</div>
    <div style={{ fontSize: 11, fontWeight: 600, color, marginTop: 2, textTransform: 'uppercase' }}>
      {label}
    </div>
  </div>
)

const cardStyle = {
  padding     : 16,
  background  : '#fff',
  border      : '1px solid #e5e5e5',
  borderRadius: 12,
  marginTop   : 12,
}

const primaryBtnStyle = {
  width       : '100%',
  padding     : '12px',
  background  : '#0a0a0a',
  color       : '#fff',
  border      : 'none',
  borderRadius: 10,
  fontSize    : 14,
  fontWeight  : 700,
  cursor      : 'pointer',
  fontFamily  : 'inherit',
}

const iconBtnStyle = {
  display       : 'flex',
  alignItems    : 'center',
  gap           : 4,
  padding       : '6px 10px',
  background    : '#fff',
  color         : '#0a0a0a',
  border        : '1.5px solid #e5e5e5',
  borderRadius  : 6,
  fontSize      : 11,
  fontWeight    : 700,
  cursor        : 'pointer',
  fontFamily    : 'inherit',
  flexShrink    : 0,
}

export default TeamConfirmationCard