// client/src/features/superadmin/components/UserDetailDrawer.jsx

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { superadminApi } from '../services/superadmin.api'

const ROLE_COLORS = {
  superadmin: { bg: '#fef3c7', fg: '#92400e' },
  owner:      { bg: '#dbeafe', fg: '#1d4ed8' },
  staff:      { bg: '#e0e7ff', fg: '#4338ca' },
  member:     { bg: '#f1f5f9', fg: '#475569' },
}

const ACTION_ICONS = {
  CENTER_SUSPENDED:      '⛔',
  CENTER_REACTIVATED:    '✅',
  CENTER_DELETED:        '🗑️',
  SUBSCRIPTION_UPGRADED: '⬆️',
  USER_SUSPENDED:        '🔒',
  USER_ACTIVATED:        '🔓',
  USER_DELETED:          '🗑️',
  OWNER_IMPERSONATED:    '🎭',
  BANK_TRANSFER_APPROVED:'💚',
  BANK_TRANSFER_REJECTED:'🔴',
  DOMAIN_VERIFIED:       '🌍',
}

export default function UserDetailDrawer({ userId, onClose, onRefresh }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [showReason, setShowReason]       = useState(false)
  const [reason, setReason]               = useState('')

  // ESC to close
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Load user
  useEffect(() => {
    setLoading(true)
    superadminApi.getUserDetail(userId)
      .then(setData)
      .catch(() => {
        toast.error('Failed to load user')
        onClose()
      })
      .finally(() => setLoading(false))
  }, [userId])

  const refresh = () => {
    superadminApi.getUserDetail(userId).then(setData)
    onRefresh?.()
  }

  const handleSuspend = async () => {
    setActionLoading('suspend')
    try {
      await superadminApi.suspendUser(userId, reason)
      toast.success('User suspended')
      setShowReason(false)
      setReason('')
      refresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to suspend')
    } finally {
      setActionLoading(null)
    }
  }

  const handleActivate = async () => {
    setActionLoading('activate')
    try {
      await superadminApi.activateUser(userId)
      toast.success('User activated')
      refresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to activate')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm(
      `Permanently delete ${data.user.name}?\n\n` +
      'This cannot be undone. The user will lose all access.'
    )) return

    setActionLoading('delete')
    try {
      await superadminApi.deleteUser(userId)
      toast.success('User deleted')
      onRefresh?.()
      onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete')
      setActionLoading(null)
    }
  }

  return (
    <>
      <div className="sa-drawer-overlay" onClick={onClose} />

      <aside className="sa-drawer">
        {/* Header */}
        <header className="sa-drawer-head">
          <div>
            <div className="sa-drawer-eyebrow">User Profile</div>
            <h2>User Details</h2>
          </div>
          <button
            className="sa-drawer-close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </header>

        {/* Body */}
        <div className="sa-drawer-body">
          {loading ? (
            <div className="sa-loading">Loading user...</div>
          ) : !data ? (
            <div className="sa-empty">
              <div className="sa-empty-icon">⚠</div>
              <div className="sa-empty-text">User not found</div>
            </div>
          ) : (
            <>
              {/* Profile section */}
              <div className="sa-profile">
                <div className="sa-profile-avatar">
                  {data.user.profilePhoto ? (
                    <img src={data.user.profilePhoto} alt={data.user.name} />
                  ) : (
                    data.user.name?.charAt(0).toUpperCase() || '?'
                  )}
                </div>
                <div className="sa-profile-info">
                  <h3 className="sa-profile-name">{data.user.name}</h3>
                  <div className="sa-profile-badges">
                    <span
                      className="sa-pill"
                      style={{
                        background: ROLE_COLORS[data.user.role]?.bg,
                        color: ROLE_COLORS[data.user.role]?.fg,
                      }}
                    >
                      {data.user.role}
                    </span>
                    {data.user.isActive ? (
                      <span className="sa-status sa-status-active">
                        <span className="sa-status-dot" />
                        Active
                      </span>
                    ) : (
                      <span className="sa-status sa-status-inactive">
                        <span className="sa-status-dot" />
                        Suspended
                      </span>
                    )}
                    {!data.user.isEmailVerified && (
                      <span className="sa-mini-warn">Unverified email</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="sa-drawer-stats">
                <div className="sa-stat-box">
                  <div className="sa-stat-label">Bookings</div>
                  <div className="sa-stat-value">
                    {data.stats.totalBookings.toLocaleString()}
                  </div>
                </div>
                <div className="sa-stat-box">
                  <div className="sa-stat-label">Total Spent</div>
                  <div className="sa-stat-value">
                    NPR {data.stats.totalSpent.toLocaleString()}
                  </div>
                </div>
                <div className="sa-stat-box">
                  <div className="sa-stat-label">Last Booking</div>
                  <div className="sa-stat-value sa-stat-small">
                    {data.stats.lastBookingDate
                      ? new Date(data.stats.lastBookingDate).toLocaleDateString('en-NP', {
                          month: 'short',
                          day: 'numeric',
                        })
                      : '—'}
                  </div>
                </div>
              </div>

              {/* Contact info */}
              <div className="sa-drawer-section">
                <h4 className="sa-section-title">Contact</h4>
                <div className="sa-info-list">
                  <div className="sa-info-row">
                    <span className="sa-info-label">Email</span>
                    <span className="sa-info-value">
                      {data.user.email ? (
                        <a href={`mailto:${data.user.email}`}>
                          {data.user.email}
                        </a>
                      ) : (
                        <span className="sa-muted">—</span>
                      )}
                    </span>
                  </div>
                  <div className="sa-info-row">
                    <span className="sa-info-label">Phone</span>
                    <span className="sa-info-value">
                      {data.user.phone ? (
                        <a href={`tel:${data.user.phone}`}>
                          {data.user.phone}
                        </a>
                      ) : (
                        <span className="sa-muted">—</span>
                      )}
                    </span>
                  </div>
                  {data.user.username && (
                    <div className="sa-info-row">
                      <span className="sa-info-label">Username</span>
                      <span className="sa-info-value">
                        <code>{data.user.username}</code>
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Center info */}
              {data.user.centerId && (
                <div className="sa-drawer-section">
                  <h4 className="sa-section-title">Center</h4>
                  <Link
                    to={`/admin/centers/${data.user.centerId._id}`}
                    className="sa-center-link"
                    onClick={onClose}
                  >
                    <div className="sa-center-link-name">
                      {data.user.centerId.name}
                    </div>
                    <div className="sa-center-link-slug">
                      /{data.user.centerId.slug}
                    </div>
                    <div className="sa-center-link-arrow">→</div>
                  </Link>
                </div>
              )}

              {/* Meta */}
              <div className="sa-drawer-section">
                <h4 className="sa-section-title">Account</h4>
                <div className="sa-info-list">
                  <div className="sa-info-row">
                    <span className="sa-info-label">User ID</span>
                    <span className="sa-info-value">
                      <code>{data.user._id}</code>
                    </span>
                  </div>
                  <div className="sa-info-row">
                    <span className="sa-info-label">Joined</span>
                    <span className="sa-info-value">
                      {new Date(data.user.createdAt).toLocaleString('en-NP')}
                    </span>
                  </div>
                  {data.user.approvedAt && (
                    <div className="sa-info-row">
                      <span className="sa-info-label">Approved</span>
                      <span className="sa-info-value">
                        {new Date(data.user.approvedAt).toLocaleDateString('en-NP')}
                        {data.user.approvedBy?.name && (
                          <span className="sa-muted">
                            {' '}by {data.user.approvedBy.name}
                          </span>
                        )}
                      </span>
                    </div>
                  )}
                  {data.user.memberSince && (
                    <div className="sa-info-row">
                      <span className="sa-info-label">Member since</span>
                      <span className="sa-info-value">
                        {new Date(data.user.memberSince).toLocaleDateString('en-NP')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent activity */}
              {data.recentActivity?.length > 0 && (
                <div className="sa-drawer-section">
                  <h4 className="sa-section-title">Recent Activity</h4>
                  <div className="sa-activity-list">
                    {data.recentActivity.map((log) => (
                      <div key={log._id} className="sa-activity-item">
                        <span className="sa-activity-icon">
                          {ACTION_ICONS[log.action] || '📋'}
                        </span>
                        <div className="sa-activity-content">
                          <div className="sa-activity-action">
                            {log.action.replace(/_/g, ' ').toLowerCase()}
                          </div>
                          {log.centerId?.name && (
                            <div className="sa-activity-meta">
                              {log.centerId.name}
                            </div>
                          )}
                        </div>
                        <span className="sa-activity-time">
                          {new Date(log.createdAt).toLocaleDateString('en-NP', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suspension reason input */}
              {showReason && (
                <div className="sa-drawer-section">
                  <h4 className="sa-section-title">Suspension Reason</h4>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Optional: why are you suspending this user?"
                    className="sa-textarea"
                    rows={3}
                  />
                  <div className="sa-actions" style={{ marginTop: 8 }}>
                    <button
                      className="sa-btn-sm"
                      onClick={() => {
                        setShowReason(false)
                        setReason('')
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="sa-btn-sm danger"
                      onClick={handleSuspend}
                      disabled={actionLoading === 'suspend'}
                    >
                      {actionLoading === 'suspend'
                        ? 'Suspending...'
                        : 'Confirm Suspend'}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer actions */}
        {data && !showReason && (
          <footer className="sa-drawer-foot">
            {data.user.role !== 'superadmin' && (
              <>
                {data.user.isActive ? (
                  <button
                    className="sa-btn-sm danger"
                    onClick={() => setShowReason(true)}
                    disabled={actionLoading !== null}
                  >
                    🔒 Suspend User
                  </button>
                ) : (
                  <button
                    className="sa-btn-sm success"
                    onClick={handleActivate}
                    disabled={actionLoading !== null}
                  >
                    🔓 Activate User
                  </button>
                )}

                {data.user.role !== 'owner' && (
                  <button
                    className="sa-btn-sm danger-outline"
                    onClick={handleDelete}
                    disabled={actionLoading !== null}
                  >
                    Delete
                  </button>
                )}
              </>
            )}
          </footer>
        )}
      </aside>
    </>
  )
}