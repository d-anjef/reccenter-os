// client/src/features/superadmin/pages/UsersListPage.jsx

import { useEffect, useState, useCallback } from 'react'
import { toast } from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { superadminApi, downloadCsv } from '../services/superadmin.api'
import UsersTable from '../components/UsersTable'
import UserDetailDrawer from '../components/UserDetailDrawer'
import '../superadmin.styles.css'

const ROLE_OPTIONS = [
  { value: '',           label: 'All roles' },
  { value: 'superadmin', label: 'SuperAdmin' },
  { value: 'owner',      label: 'Owners' },
  { value: 'staff',      label: 'Staff' },
  { value: 'member',     label: 'Members' },
]

const STATUS_OPTIONS = [
  { value: '',           label: 'All statuses' },
  { value: 'active',     label: 'Active' },
  { value: 'inactive',   label: 'Suspended' },
  { value: 'unverified', label: 'Unverified' },
]

export default function UsersListPage() {
  const [data, setData] = useState({ users: [], total: 0, totalPages: 1 })
  const [filters, setFilters] = useState({
    page: 1, role: '', status: '', search: '',
  })
  const [loading, setLoading] = useState(true)
  const [selectedUserId, setSelectedUserId] = useState(null)
  const [exporting, setExporting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const result = await superadminApi.getUsers(filters)
      setData(result)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  const handleExport = async () => {
    setExporting(true)
    try {
      const blob = await superadminApi.exportUsers(filters.role)
      downloadCsv(blob, `users-${Date.now()}.csv`)
      toast.success('CSV exported successfully')
    } catch {
      toast.error('Export failed')
    } finally {
      setExporting(false)
    }
  }

  return (
    <DashboardShell>
      <div className="sa-page">
        {/* Header */}
        <div className="sa-page-header">
          <div>
            <h1>Users ({data.total.toLocaleString()})</h1>
            <span className="sa-muted">
              All users across the platform — members, staff, owners
            </span>
          </div>
          <button
            className="sa-btn"
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? 'Exporting...' : '📥 Export CSV'}
          </button>
        </div>

        {/* Filters */}
        <div className="sa-filters">
          <input
            type="text"
            placeholder="Search by name, email, phone, or username..."
            value={filters.search}
            onChange={(e) =>
              setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))
            }
            className="sa-input"
          />
          <select
            value={filters.role}
            onChange={(e) =>
              setFilters((f) => ({ ...f, role: e.target.value, page: 1 }))
            }
            className="sa-select"
          >
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) =>
              setFilters((f) => ({ ...f, status: e.target.value, page: 1 }))
            }
            className="sa-select"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {/* Content */}
        {loading ? (
          <div className="sa-loading">Loading users...</div>
        ) : (
          <>
            <UsersTable
              users={data.users}
              onSelect={(u) => setSelectedUserId(u._id)}
              onRefresh={load}
            />

            {/* Pagination */}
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
          </>
        )}

        {/* User Detail Drawer */}
        {selectedUserId && (
          <UserDetailDrawer
            userId={selectedUserId}
            onClose={() => setSelectedUserId(null)}
            onRefresh={load}
          />
        )}
      </div>
    </DashboardShell>
  )
}