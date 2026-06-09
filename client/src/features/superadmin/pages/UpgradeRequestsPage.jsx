import { useEffect, useState, useCallback } from 'react'
import DashboardShell   from '../../../components/layout/DashboardShell'
import { adminUpgradeApi } from '../services/upgradeRequest.api'
import UpgradeRequestCard  from '../components/UpgradeRequestCard'
import '../superadmin.styles.css'

const TABS = [
  { key: 'pending',  label: 'Pending'  },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
  { key: '',         label: 'All'      },
]

export default function UpgradeRequestsPage() {
  const [activeTab, setActiveTab] = useState('pending')
  const [data,      setData]      = useState({ requests: [], total: 0, pendingCount: 0 })
  const [loading,   setLoading]   = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await adminUpgradeApi.getAll({
        status: activeTab || undefined,
        page  : 1,
        limit : 50,
      })
      setData(result ?? { requests: [], total: 0, pendingCount: 0 })
    } catch (err) {
      console.error('[UpgradeRequests] load failed:', err)
      setData({ requests: [], total: 0, pendingCount: 0 })
    } finally {
      setLoading(false)
    }
  }, [activeTab])

  useEffect(() => { load() }, [load])

  return (
    <DashboardShell>
      <div className="sa-page">

        {/* ── Header ── */}
        <div className="sa-page-header">
          <div>
            <h1>Upgrade Requests</h1>
            <span className="sa-muted">
              Review and approve plan upgrade requests from center owners
            </span>
          </div>
          {data.pendingCount > 0 && (
            <span className="sa-pending-badge">
              {data.pendingCount} pending
            </span>
          )}
        </div>

        {/* ── Tabs ── */}
        <div className="sa-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`sa-tab${activeTab === t.key ? ' active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.label}
              {t.key === 'pending' && data.pendingCount > 0 && (
                <span className="sa-tab-count">{data.pendingCount}</span>
              )}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        {loading ? (
          <div className="sa-loading">
            <div className="sa-spinner" />
            Loading requests…
          </div>
        ) : data.requests.length === 0 ? (
          <div className="sa-empty">
            <div className="sa-empty-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.5" style={{ width: 32, height: 32 }}>
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
            </div>
            <div className="sa-empty-text">
              No {activeTab || ''} upgrade requests found
            </div>
          </div>
        ) : (
          <div className="sa-requests-grid">
            {data.requests.map((req) => (
              <UpgradeRequestCard
                key={req._id}
                request={req}
                onRefresh={load}
              />
            ))}
          </div>
        )}

      </div>
    </DashboardShell>
  )
}