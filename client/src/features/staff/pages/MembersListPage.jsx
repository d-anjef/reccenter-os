import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getMembersApi } from '../services/staff.api'
import { SearchIcon, CheckIcon, UsersIcon } from '../components/StaffIcons'
import '../styles/staff.styles.css'

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const getInitials = (name) =>
  name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() ?? '?'

// ─── Main Component ───────────────────────────────────────────────────────────

const MembersListPage = () => {
  const [members, setMembers] = useState([])
  const [search,  setSearch]  = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true)
      const params = { limit: 50 }
      if (search.trim().length >= 2) params.search = search

      getMembersApi(params)
        .then((res) => {
          const list = res.data?.data?.users
                    ?? res.data?.data?.members
                    ?? []
          setMembers(Array.isArray(list) ? list : [])
        })
        .catch(() => setMembers([]))
        .finally(() => setLoading(false))
    }, 300)

    return () => clearTimeout(t)
  }, [search])

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          {/* Header */}
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Members</h1>
              <p className="st-subtitle">
                {members.length} member{members.length !== 1 ? 's' : ''} found
              </p>
            </div>
            <Link to="/staff/check-in" className="st-cta-btn">
              <CheckIcon />
              Check-in Member
            </Link>
          </div>

          {/* Search */}
          <div className="st-search-bar-wrap">
            <span className="st-search-icon"><SearchIcon /></span>
            <input
              type="text"
              className="st-search-input"
              placeholder="Search by name, email, or phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Content */}
          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2,3].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 60}ms`, height: 60 }}
                />
              ))}
            </div>
          ) : members.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><UsersIcon /></div>
              <h3>No members found</h3>
              <p>{search ? `No results for "${search}"` : 'Try a different search term'}</p>
            </div>
          ) : (
            <div className="st-members-table-wrap">
              <div style={{ overflowX: 'auto' }}>
                <table className="st-members-table">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map((m) => (
                      <tr key={m._id}>
                        <td>
                          <div className="st-member-cell">
                            <div className="st-member-avatar">
                              {getInitials(m.name)}
                            </div>
                            <div>
                              <strong>{m.name}</strong>
                              <div className="st-member-email">{m.email}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--st-text-3)' }}>
                          {m.phone ?? '—'}
                        </td>
                        <td>
                          <span className={`st-pill ${m.status === 'approved' ? 'on' : 'off'}`}>
                            {m.status ?? 'Active'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--st-text-4)', fontVariantNumeric: 'tabular-nums' }}>
                          {fmtDate(m.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MembersListPage