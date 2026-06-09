// client/src/features/superadmin/components/UsersTable.jsx

import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { superadminApi } from '../services/superadmin.api'

const ROLE_COLORS = {
  superadmin: { bg: '#fef3c7', fg: '#92400e' },
  owner:      { bg: '#dbeafe', fg: '#1d4ed8' },
  staff:      { bg: '#e0e7ff', fg: '#4338ca' },
  member:     { bg: '#f1f5f9', fg: '#475569' },
}

export default function UsersTable({ users, onSelect, onRefresh }) {
  const [actionId, setActionId] = useState(null)

  const handleQuickToggle = async (user, e) => {
    e.stopPropagation()
    setActionId(user._id + '_toggle')
    try {
      if (user.isActive) {
        await superadminApi.suspendUser(user._id, '')
        toast.success('User suspended')
      } else {
        await superadminApi.activateUser(user._id)
        toast.success('User activated')
      }
      onRefresh()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Action failed')
    } finally {
      setActionId(null)
    }
  }

  if (!users || users.length === 0) {
    return (
      <div className="sa-empty">
        <div className="sa-empty-icon">👤</div>
        <div className="sa-empty-text">No users match your filters.</div>
      </div>
    )
  }

  return (
    <div className="sa-table-wrapper">
      <table className="sa-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Center</th>
            <th>Status</th>
            <th>Joined</th>
            <th style={{ width: 160 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const role = ROLE_COLORS[u.role] || {}
            return (
              <tr
                key={u._id}
                className="sa-table-row"
                onClick={() => onSelect(u)}
              >
                <td>
                  <div className="sa-user-cell">
                    <div className="sa-user-avatar">
                      {u.profilePhoto ? (
                        <img src={u.profilePhoto} alt={u.name} />
                      ) : (
                        u.name?.charAt(0).toUpperCase() || '?'
                      )}
                    </div>
                    <div className="sa-user-info">
                      <div className="sa-user-name">{u.name}</div>
                      <div className="sa-user-email">
                        {u.email || u.phone || '—'}
                      </div>
                    </div>
                  </div>
                </td>

                <td>
                  <span
                    className="sa-pill"
                    style={{
                      background: role.bg,
                      color: role.fg,
                    }}
                  >
                    {u.role}
                  </span>
                </td>

                <td>
                  {u.centerId?.name ? (
                    <span className="sa-center-tag">{u.centerId.name}</span>
                  ) : (
                    <span className="sa-muted">—</span>
                  )}
                </td>

                <td>
                  <div className="sa-status-cell">
                    {u.isActive ? (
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
                    {!u.isEmailVerified && (
                      <span className="sa-mini-warn">Unverified</span>
                    )}
                  </div>
                </td>

                <td>
                  <span className="sa-date">
                    {new Date(u.createdAt).toLocaleDateString('en-NP', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </td>

                <td onClick={(e) => e.stopPropagation()}>
                  <div className="sa-actions">
                    <button
                      className="sa-btn-sm"
                      onClick={() => onSelect(u)}
                    >
                      View
                    </button>
                    {u.role !== 'superadmin' && (
                      <button
                        className={`sa-btn-sm ${u.isActive ? 'danger' : 'success'}`}
                        onClick={(e) => handleQuickToggle(u, e)}
                        disabled={actionId === u._id + '_toggle'}
                      >
                        {actionId === u._id + '_toggle'
                          ? '...'
                          : u.isActive
                          ? 'Suspend'
                          : 'Activate'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}