// client/src/features/superadmin/pages/OwnersListPage.jsx

import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { superadminApi } from '../services/superadmin.api'
import '../superadmin.styles.css'

const PLAN_COLORS = {
  trial:      '#94a3b8',
  starter:    '#0a0a0a',
  pro:        '#16a34a',
  enterprise: '#d97706',
}

const STATUS_COLORS = {
  trialing:  { bg: '#fef3c7', fg: '#92400e' },
  active:    { bg: '#dcfce7', fg: '#15803d' },
  overdue:   { bg: '#ffedd5', fg: '#9a3412' },
  suspended: { bg: '#fee2e2', fg: '#b91c1c' },
  cancelled: { bg: '#f1f5f9', fg: '#64748b' },
}

export default function OwnersListPage() {
  const [data, setData] = useState({ owners: [], total: 0, totalPages: 1 })
  const [filters, setFilters] = useState({ page: 1, search: '' })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await superadminApi.getOwners(filters)
      setData(result)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  return (
    <DashboardShell>
      <div className="sa-page">
        <div className="sa-page-header">
          <div>
            <h1>Center Owners ({data.total})</h1>
            <span className="sa-muted">
              Quick access to all center owners with contact details
            </span>
          </div>
        </div>

        <div className="sa-filters">
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={filters.search}
            onChange={(e) =>
              setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))
            }
            className="sa-input"
          />
        </div>

        {loading ? (
          <div className="sa-loading">Loading owners...</div>
        ) : data.owners.length === 0 ? (
          <div className="sa-empty">
            <div className="sa-empty-icon">👥</div>
            <div className="sa-empty-text">No owners found.</div>
          </div>
        ) : (
          <div className="sa-owners-grid">
            {data.owners.map((owner) => {
              const sub = owner.subscription
              const status = sub?.status || 'none'
              const plan = sub?.plan || 'none'
              const statusStyle = STATUS_COLORS[status] || {}

              return (
                <div key={owner._id} className="sa-owner-card">
                  {/* Header with avatar */}
                  <div className="sa-owner-head">
                    <div className="sa-owner-avatar">
                      {owner.profilePhoto ? (
                        <img src={owner.profilePhoto} alt={owner.name} />
                      ) : (
                        owner.name?.charAt(0).toUpperCase() || 'O'
                      )}
                    </div>
                    <div className="sa-owner-name-block">
                      <div className="sa-owner-name">{owner.name}</div>
                      <div className="sa-owner-center">
                        {owner.centerId?.name || 'No center'}
                      </div>
                    </div>
                  </div>

                  {/* Plan + Status */}
                  <div className="sa-owner-meta">
                    {sub && (
                      <>
                        <span
                          className="sa-pill"
                          style={{
                            background: PLAN_COLORS[plan] + '22',
                            color: PLAN_COLORS[plan],
                          }}
                        >
                          {plan}
                        </span>
                        <span
                          className="sa-pill"
                          style={{
                            background: statusStyle.bg,
                            color: statusStyle.fg,
                          }}
                        >
                          {status}
                        </span>
                      </>
                    )}
                    {!owner.isActive && (
                      <span
                        className="sa-pill"
                        style={{ background: '#fee2e2', color: '#b91c1c' }}
                      >
                        Suspended
                      </span>
                    )}
                  </div>

                  {/* Contact */}
                  <div className="sa-owner-contact">
                    {owner.email && (
                      <a
                        href={`mailto:${owner.email}`}
                        className="sa-owner-contact-item"
                      >
                        <span>📧</span>
                        <span className="sa-owner-contact-text">
                          {owner.email}
                        </span>
                      </a>
                    )}
                    {owner.phone && (
                      <a
                        href={`tel:${owner.phone.replace(/\s/g, '')}`}
                        className="sa-owner-contact-item"
                      >
                        <span>📞</span>
                        <span className="sa-owner-contact-text">
                          {owner.phone}
                        </span>
                      </a>
                    )}
                  </div>

                  {/* Footer actions */}
                  <div className="sa-owner-actions">
                    {owner.centerId?._id && (
                      <Link
                        to={`/admin/centers/${owner.centerId._id}`}
                        className="sa-btn-sm"
                      >
                        View center
                      </Link>
                    )}
                  </div>

                  {/* Joined date */}
                  <div className="sa-owner-joined">
                    Joined{' '}
                    {new Date(owner.createdAt).toLocaleDateString('en-NP', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {data.totalPages > 1 && (
          <div className="sa-pagination">
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
              className="sa-btn-sm"
            >
              ← Previous
            </button>
            <span>
              Page {filters.page} of {data.totalPages}
            </span>
            <button
              disabled={filters.page >= data.totalPages}
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              className="sa-btn-sm"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}