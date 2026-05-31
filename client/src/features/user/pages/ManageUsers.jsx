import { useState, useEffect } from 'react'
import { Link }                from 'react-router-dom'
import DashboardShell          from '../../../components/layout/DashboardShell'
import toast                   from 'react-hot-toast'
import {
  getAllUsersApi,
  deactivateUserApi,
  reactivateUserApi,
} from '../services/user.api'
import '../user.styles.css'

const ROLE_TABS = [
  { value: '',       label: 'All Members' },
  { value: 'staff',  label: 'Staff'       },
]

const STATUS_TABS = [
  { value: '',         label: 'All'      },
  { value: 'approved', label: 'Approved' },
  { value: 'pending',  label: 'Pending'  },
  { value: 'rejected', label: 'Rejected' },
]

const ManageUsers = () => {
  const [users, setUsers]               = useState([])
  const [isLoading, setIsLoading]       = useState(true)
  const [search, setSearch]             = useState('')
  const [roleFilter, setRoleFilter]     = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const params = { limit: 50 }
      if (search)       params.search         = search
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
  }

  useEffect(() => { fetchUsers() }, [roleFilter, statusFilter])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchUsers()
  }

  const handleDeactivate = async (id, name) => {
    if (!confirm('Deactivate ' + name + '?')) return
    try {
      await deactivateUserApi(id)
      toast.success('User deactivated')
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to deactivate')
    }
  }

  const handleReactivate = async (id) => {
    try {
      await reactivateUserApi(id)
      toast.success('User reactivated')
      fetchUsers()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to reactivate')
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Users</h1>
        <Link to="/owner/approvals" className="btn btn-warning btn-sm">
          View Pending Approvals
        </Link>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="user-search-bar">
        <input
          type="text"
          className="form-input"
          placeholder="Search by name, email, username, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {/* Tabs */}
      <div className="flex flex-gap-2 mb-4">
        {ROLE_TABS.map((tab) => (
          <button
            key={tab.value}
            className={'btn btn-sm ' + (roleFilter === tab.value ? 'btn-primary' : 'btn-ghost')}
            onClick={() => setRoleFilter(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {roleFilter !== 'staff' && (
        <div className="flex flex-gap-2 mb-4">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              className={'btn btn-sm ' + (statusFilter === tab.value ? 'btn-primary' : 'btn-ghost')}
              onClick={() => setStatusFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Table */}
      {isLoading ? (
        <div className="flex-center p-8">
          <div className="spinner spinner-primary" style={{ width: 32, height: 32 }} />
        </div>
      ) : users.length > 0 ? (
        <div className="card">
          <div className="table-wrapper" style={{ border: 'none' }}>
            <table className="table">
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
                {users.map((u) => (
                  <tr key={u._id}>
                    <td><strong>{u.name}</strong></td>
                    <td className="text-sm">{u.username ?? '—'}</td>
                    <td className="text-sm">{u.email ?? '—'}</td>
                    <td className="text-sm">{u.phone ?? '—'}</td>
                    <td>
                      <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.role === 'member' && u.approvalStatus && (
                        <span className={
                          'badge ' +
                          (u.approvalStatus === 'approved' ? 'badge-success' :
                           u.approvalStatus === 'pending'  ? 'badge-warning' :
                           'badge-danger')
                        }>
                          {u.approvalStatus}
                        </span>
                      )}
                      {(!u.approvalStatus || u.role !== 'member') && (
                        <span className={'badge ' + (u.isActive ? 'badge-success' : 'badge-danger')}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </td>
                    <td className="text-sm text-muted">{formatDate(u.createdAt)}</td>
                    <td>
                      {u.isActive ? (
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeactivate(u._id, u.name)}
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleReactivate(u._id)}
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state card">
          <div className="empty-state-icon">👥</div>
          <h3 style={{ color: 'var(--color-text)' }}>No users found</h3>
          <p className="text-muted text-sm">
            {search ? 'No results for "' + search + '"' : 'No users in this category.'}
          </p>
        </div>
      )}
    </DashboardShell>
  )
}

export default ManageUsers