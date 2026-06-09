import { useState, useEffect, useRef, useCallback } from 'react'
import { getMembersApi } from '../services/staff.api'
import { SearchIcon }    from './StaffIcons'

const getInitials = (name) =>
  name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() ?? '?'

const MemberSearchInput = ({
  onSelect,
  placeholder = 'Search by name, email, or phone…',
}) => {
  const [query,   setQuery]   = useState('')
  const [results, setResults] = useState([])
  const [open,    setOpen]    = useState(false)
  const [loading, setLoading] = useState(false)
  const wrapperRef            = useRef(null)

  // ── Close on outside click ──
  const handleOutside = useCallback((e) => {
    if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
      setOpen(false)
    }
  }, [])

  useEffect(() => {
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [handleOutside])

  // ── Debounced search ──
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }

    const t = setTimeout(() => {
      setLoading(true)
      getMembersApi({ search: query, limit: 8 })
        .then((res) => {
          const list = res.data?.data?.users
                    ?? res.data?.data?.members
                    ?? []
          setResults(Array.isArray(list) ? list : [])
          setOpen(true)
        })
        .catch(() => setResults([]))
        .finally(() => setLoading(false))
    }, 300)

    return () => clearTimeout(t)
  }, [query])

  const handlePick = (member) => {
    onSelect(member)
    setQuery('')
    setResults([])
    setOpen(false)
  }

  const showDropdown = open && query.trim().length >= 2

  return (
    <div className="st-search" ref={wrapperRef}>
      <span className="st-search-icon">
        <SearchIcon />
      </span>

      <input
        type="text"
        className="st-search-input"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => { if (results.length > 0) setOpen(true) }}
        autoFocus
      />

      {showDropdown && (
        <div className="st-search-dropdown">

          {/* Loading */}
          {loading && (
            <div className="st-search-msg">
              Searching…
            </div>
          )}

          {/* No results */}
          {!loading && results.length === 0 && (
            <div className="st-search-msg">
              No members found for "{query}"
            </div>
          )}

          {/* Results */}
          {!loading && results.map((m) => (
            <button
              key={m._id}
              type="button"
              className="st-search-item"
              onClick={() => handlePick(m)}
            >
              <div className="st-search-avatar">
                {getInitials(m.name)}
              </div>
              <div className="st-search-info">
                <div className="st-search-name">{m.name}</div>
                <div className="st-search-meta">
                  {m.email}
                  {m.phone && ` · ${m.phone}`}
                </div>
              </div>
            </button>
          ))}

        </div>
      )}
    </div>
  )
}

export default MemberSearchInput