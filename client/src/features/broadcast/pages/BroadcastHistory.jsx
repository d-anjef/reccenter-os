import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getBroadcastHistoryApi } from '../services/broadcast.api'

const STATUS_STYLES = {
  draft     : { bg: '#f5f5f5', color: '#525252', label: 'Draft' },
  sending   : { bg: '#dbeafe', color: '#1e40af', label: 'Sending...' },
  completed : { bg: '#dcfce7', color: '#166534', label: 'Sent' },
  failed    : { bg: '#fee2e2', color: '#991b1b', label: 'Failed' },
}

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }) : '—'

const BroadcastHistory = () => {
  const [broadcasts, setBroadcasts] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    getBroadcastHistoryApi({ limit: 50 })
      .then((res) => setBroadcasts(res.data?.data?.broadcasts ?? []))
      .catch(() => setBroadcasts([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardShell>
      <div style={{ padding: 24, maxWidth: 900, margin: '0 auto' }}>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#737373', textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Broadcasts
            </div>
            <h1 style={{ margin: '4px 0 6px', fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>
              Message History
            </h1>
            <p style={{ margin: 0, fontSize: 14, color: '#737373' }}>
              All announcements sent to your members
            </p>
          </div>

          <Link
            to="/owner/broadcasts/new"
            style={{
              padding: '12px 20px',
              background: '#0a0a0a',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            + Send Broadcast
          </Link>
        </div>

        {loading ? (
          <div style={{ padding: 60, textAlign: 'center', color: '#737373' }}>Loading...</div>
        ) : broadcasts.length === 0 ? (
          <div style={{
            padding: 60,
            textAlign: 'center',
            background: '#fafafa',
            border: '2px dashed #e5e5e5',
            borderRadius: 16,
          }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📢</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700 }}>No broadcasts yet</h3>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#737373' }}>
              Send your first announcement to your members
            </p>
            <Link to="/owner/broadcasts/new" style={{
              display: 'inline-block',
              padding: '10px 20px',
              background: '#0a0a0a',
              color: '#fff',
              textDecoration: 'none',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
            }}>
              Send First Broadcast
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {broadcasts.map((b) => {
              const status = STATUS_STYLES[b.status] ?? STATUS_STYLES.draft
              return (
                <div key={b._id} style={{
                  padding: 20,
                  background: '#fff',
                  border: '1px solid #e5e5e5',
                  borderRadius: 12,
                  display: 'flex',
                  gap: 16,
                  alignItems: 'flex-start',
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                      <span style={{
                        padding: '3px 10px',
                        background: status.bg,
                        color: status.color,
                        borderRadius: 100,
                        fontSize: 11,
                        fontWeight: 700,
                      }}>
                        {status.label}
                      </span>
                      <span style={{ fontSize: 12, color: '#a3a3a3' }}>
                        {fmtDate(b.createdAt)}
                      </span>
                    </div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#0a0a0a', marginBottom: 4 }}>
                      {b.subject}
                    </div>
                    <div style={{
                      fontSize: 13,
                      color: '#737373',
                      lineHeight: 1.5,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                      {b.message}
                    </div>

                    <div style={{
                      marginTop: 12,
                      display: 'flex',
                      gap: 12,
                      fontSize: 12,
                      color: '#525252',
                    }}>
                      <span>📊 {b.stats?.sent ?? 0} / {b.stats?.total ?? 0} sent</span>
                      {b.stats?.failed > 0 && <span style={{ color: '#dc2626' }}>⚠ {b.stats.failed} failed</span>}
                      {b.stats?.pushSent > 0 && <span>🔔 {b.stats.pushSent} push</span>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default BroadcastHistory