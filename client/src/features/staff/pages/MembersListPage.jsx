import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getMembersApi } from '../services/staff.api'
import '../styles/staff.styles.css'

const MembersListPage = () => {
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true)
      const params = { limit: 50 }
      if (search.trim().length >= 2) params.search = search
      getMembersApi(params)
        .then((res) => {
          const list = res.data?.data?.users || res.data?.data?.members || []
          setMembers(Array.isArray(list) ? list : [])
        })
        .catch(() => setMembers([]))
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(t)
  }, [search])

  return (
    <DashboardShell>
      <div className="st-page">
        <div className="st-header">
          <div>
            <h1 className="st-title">Members</h1>
            <p className="st-subtitle">{members.length} total</p>
          </div>
          <Link to="/staff/check-in" className="st-cta-btn">
            ✓ Check-in member
          </Link>
        </div>

        <div className="st-search-bar-wrap">
          <svg className="st-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="st-search-input"
            placeholder="Search by name, email, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="st-skeleton-list">
            {[1, 2, 3, 4].map((i) => <div key={i} className="st-skeleton-row" />)}
          </div>
        ) : members.length === 0 ? (
          <div className="st-empty">
            <div className="st-empty-icon">👥</div>
            <h3>No members found</h3>
            <p>Try a different search term</p>
          </div>
        ) : (
          <div className="st-members-table-wrap">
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
                {members.map((m) => {
                  const initials = m.name?.split(' ')
                    .map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'
                  return (
                    <tr key={m._id}>
                      <td>
                        <div className="st-member-cell">
                          <div className="st-member-avatar">{initials}</div>
                          <div>
                            <strong>{m.name}</strong>
                            <div className="st-member-email">{m.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>{m.phone || '—'}</td>
                      <td>
                        <span className={`st-pill ${m.status === 'approved' ? 'on' : 'off'}`}>
                          {m.status || 'Active'}
                        </span>
                      </td>
                      <td>
                        {m.createdAt
                          ? new Date(m.createdAt).toLocaleDateString('en-GB', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })
                          : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default MembersListPage