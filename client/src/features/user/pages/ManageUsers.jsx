import { useState, useEffect } from 'react'
import DashboardShell          from '../../../components/layout/DashboardShell'
import axiosInstance            from '../../../services/axiosInstance'
import toast                   from 'react-hot-toast'
import '../user.styles.css'

const ManageUsers = () => {
  const [users, setUsers]         = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch]       = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  const fetchUsers = async () => {
    setIsLoading(true)
    try {
      const params = { limit: 50 }
      if (search)     params.search = search
      if (roleFilter) params.role   = roleFilter

      const response = await axiosInstance.get('/users', { params })
      setUsers(response.data?.data?.users ?? [])
    } catch {
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [roleFilter])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchUsers()
  }

  const handleDeactivate = async (id) => {
    if (!confirm('Are you sure you want to deactivate this user?')) return

    try {
      await axiosInstance.patch('/users/' + id + '/deactivate')
      toast.success('User deactivated')
      fetchUsers()
    } catch (error) {
      toast.error(error.response?.data?.message ?? 'Failed to deactivate')
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  const roleFilters = ['', 'member', 'staff', 'owner']

  return (
    <DashboardShell>
      <div className="page-header">
        <h1 className="page-title">Manage Members</h1>
      </div>

      {/* Search + Filter */}
      <form onSubmit={handleSearch} className="user-search-bar">
        <input
          type="text"
          className="form-input"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      <div className="flex flex-gap-2 mb-4">
        {roleFilters.map((r) => (
          <button
            key={r}
            className={'btn btn-sm ' + (roleFilter === r ? 'btn-primary' : 'btn-ghost')}
            onClick={() => setRoleFilter(r)}
          >
            {r ? r.charAt(0).toUpperCase() + r.slice(1) + 's' : 'All Roles'}
          </button>
        ))}
      </div>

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
                    <td className="text-sm">{u.email}</td>
                    <td className="text-sm">{u.phone ?? '—'}</td>
                    <td>
                      <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={'badge ' + (u.isActive ? 'badge-success' : 'badge-danger')}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-sm text-muted">{formatDate(u.createdAt)}</td>
                    <td>
                      {u.isActive && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDeactivate(u._id)}
                        >
                          Deactivate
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
            {search ? 'No results for "' + search + '"' : 'No members registered yet.'}
          </p>
        </div>
      )}
    </DashboardShell>
  )
}

export default ManageUsers