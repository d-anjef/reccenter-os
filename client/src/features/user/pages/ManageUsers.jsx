import { useState, useEffect, useCallback, useRef } from 'react'
import { Link }           from 'react-router-dom'
import DashboardShell     from '../../../components/layout/DashboardShell'
import toast              from 'react-hot-toast'
import {
  getAllUsersApi,
  deactivateUserApi,
  reactivateUserApi,
} from '../services/user.api'
import {
  SearchIcon, CloseIcon, UsersIcon,
  CheckCircleIcon, BanIcon, ArrowRightIcon,
} from '../components/UserIcons'
import '../user.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const ROLE_FILTERS = [
  { value: '',      label: 'All Members' },
  { value: 'staff', label: 'Staff'       },
]

const STATUS_FILTERS = [
  { value: '',         label: 'All'      },
  { value: 'approved', label: 'Approved' },
  { value: 'pending',  label: 'Pending'  },
  { value: 'rejected', label: 'Rejected' },
]

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  }) : '—'

const getInitials = (name) =>
  name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Badge helpers ────────────────────────────────────────────────────────────

const ApprovalBadge = ({ status }) => {
  const map = {
    approved: { cls: 'u-badge-green', label: 'Approved' },
    pending : { cls: 'u-badge-amber', label: 'Pending'  },
    rejected: { cls: 'u-badge-red',   label: 'Rejected' },
  }
  const cfg = map[status] ?? { cls: 'u-badge-gray', label: status }
  return <span className={`u-badge ${cfg.cls}`}>{cfg.label}</span>
}

const ActiveBadge = ({ isActive }) => (
  <span className={`u-badge ${isActive ? 'u-badge-green' : 'u-badge-red'}`}>
    {isActive ? 'Active' : 'Inactive'}
  </span>
)

const RoleBadge = ({ role }) => {
  const map = {
    member    : 'u-badge-gray',
    staff     : 'u-badge-blue',
    owner     : 'u-badge-amber',
    superadmin: 'u-badge-red',
  }
  return (
    <span className={`u-badge ${map[role] ?? 'u-badge-gray'}`}
      style={{ textTransform: 'capitalize' }}>
      {role}
    </span>
  )
}

// ─── Row Skeleton ─────────────────────────────────────────────────────────────

const RowSkeleton = () => (
  <tr>
    {[80, 60, 110, 70, 50, 60, 70, 80].map((w, i) => (
      <td key={i} style={{ padding: '12px 16px' }}>
        <div className="u-skeleton" style={{ width: w, height: 13 }} />
      </td>
    ))}
  </tr>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const ManageUsers = () => {
  const [users, setUsers]               = useState([])
  const [isLoading, setIsLoading]       = useState(true)
  const [search, setSearch]             = useState('')
  const [roleFilter, setRoleFilter]     = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [actionId, setActionId]         = useState(null)
  const searchRef                       = useRef(null)

  const fetchUsers = useCallback(async (searchVal) => {
    setIsLoading(true)
    try {
      const params = { limit: 50 }
      if (searchVal)    params.search         = searchVal
      if (roleFilter)   params.role           = roleFilter
      if (statusFilter) params.approvalStatus = statusFilter

      const res  = await getAllUsersApi(params)
      const list = res.data?.data?.data
                ?? res.data?.data?.users
                ?? res.data?.data
                ?? []
      setUsers(Array.isArray(list) ? list : [])
    } catch {
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }, [roleFilter, statusFilter])

  // Re-fetch when filters change
  useEffect(() => { fetchUsers(search) }, [roleFilter, statusFilter])

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => { fetchUsers(search) }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const handleDeactivate = async (id, name) => {
    if (!window.confirm(`Deactivate ${name}?`)) return
    setActionId(id)
    try {
      await deactivateUserApi(id)
      toast.success('User deactivated')
      fetchUsers(search)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed')
    } finally {
      setActionId(null)
    }
  }

  const handleReactivate = async (id) => {
    setActionId(id)
    try {
      await reactivateUserApi(id)
      toast.success('User reactivated')
      fetchUsers(search)
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed')
    } finally {
      setActionId(null)
    }
  }

  const clearSearch = () => {
    setSearch('')
    searchRef.current?.focus()
  }

  return (
    <DashboardShell>
      <div className="u-root">
        <div className="u-page">

          {/* ── Header ── */}
          <div className="u-header">
            <div className="u-header-left">
              <span className="u-eyebrow">Management</span>
              <h1 className="u-title">Members & Staff</h1>
              {!isLoading && (
                <p className="u-subtitle">
                  {users.length} user{users.length !== 1 ? 's' : ''} found
                </p>
              )}
            </div>
            <div className="u-header-actions">
              <Link to="/owner/approvals" className="u-btn u-btn-warning">
                <CloseIcon />
                View Approvals
                <ArrowRightIcon />
              </Link>
            </div>
          </div>

          {/* ── Search ── */}
          <div className="u-search-row">
            <div className="u-search-wrap">
              <span className="u-search-icon">
                <SearchIcon />
              </span>
              <input
                ref={searchRef}
                type="text"
                className="u-search-input"
                placeholder="Search by name, email, username, phone…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="u-search-clear" onClick={clearSearch} type="button">
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          {/* ── Filters ── */}
          <div className="u-filter-bar">
            {ROLE_FILTERS.map((f) => (
              <button
                key={f.value}
                className={`u-filter-btn${roleFilter === f.value ? ' active' : ''}`}
                onClick={() => setRoleFilter(f.value)}
              >
                {f.label}
              </button>
            ))}

            {roleFilter !== 'staff' && (
              <>
                <div className="u-filter-sep" />
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    className={`u-filter-btn${statusFilter === f.value ? ' active' : ''}`}
                    onClick={() => setStatusFilter(f.value)}
                  >
                    {f.label}
                  </button>
                ))}
              </>
            )}
          </div>

          {/* ── Table ── */}
          {isLoading ? (
            <div className="u-table-wrap">
              <table className="u-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)}
                </tbody>
              </table>
            </div>
          ) : users.length > 0 ? (
            <div className="u-table-wrap">
              <div style={{ overflowX: 'auto' }}>
                <table className="u-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u._id}
                        style={{ animationDelay: `${Math.min(i * 20, 200)}ms` }}>

                        {/* Name + avatar */}
                        <td>
                          <div className="u-user-cell">
                            <div className="u-avatar">
                              {u.profilePhoto
                                ? <img src={u.profilePhoto} alt={u.name} />
                                : getInitials(u.name)
                              }
                            </div>
                            <div className="u-user-cell-info">
                              <span className="u-user-cell-name">{u.name}</span>
                            </div>
                          </div>
                        </td>

                        <td style={{ color: 'var(--u-text-4)', fontSize: 12 }}>
                          {u.username ?? '—'}
                        </td>

                        <td style={{ fontSize: 12 }}>
                          {u.email ?? '—'}
                        </td>

                        <td style={{ fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>
                          {u.phone ?? '—'}
                        </td>

                        <td><RoleBadge role={u.role} /></td>

                        <td>
                          {u.role === 'member' && u.approvalStatus
                            ? <ApprovalBadge status={u.approvalStatus} />
                            : <ActiveBadge isActive={u.isActive} />
                          }
                        </td>

                        <td style={{
                          fontSize: 12,
                          color: 'var(--u-text-4)',
                          fontVariantNumeric: 'tabular-nums',
                        }}>
                          {fmtDate(u.createdAt)}
                        </td>

                        <td>
                          <div className="u-row-actions">
                            {u.isActive ? (
                              <button
                                className="u-btn u-btn-danger u-btn-sm"
                                onClick={() => handleDeactivate(u._id, u.name)}
                                disabled={actionId === u._id}
                              >
                                <BanIcon />
                                {actionId === u._id ? '…' : 'Deactivate'}
                              </button>
                            ) : (
                              <button
                                className="u-btn u-btn-success u-btn-sm"
                                onClick={() => handleReactivate(u._id)}
                                disabled={actionId === u._id}
                              >
                                <CheckCircleIcon />
                                {actionId === u._id ? '…' : 'Reactivate'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="u-empty">
              <div className="u-empty-icon"><UsersIcon /></div>
              <div className="u-empty-title">No users found</div>
              <div className="u-empty-desc">
                {search
                  ? `No results for "${search}". Try a different search.`
                  : 'No users match the selected filters.'
                }
              </div>
              {(search || roleFilter || statusFilter) && (
                <button
                  className="u-btn u-btn-ghost"
                  onClick={() => { setSearch(''); setRoleFilter(''); setStatusFilter('') }}
                  style={{ marginTop: 12, height: 34 }}
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default ManageUsers