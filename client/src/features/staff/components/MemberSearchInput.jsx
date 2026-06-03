import { useState, useEffect, useRef } from 'react'
import { getMembersApi } from '../services/staff.api'

const MemberSearchInput = ({ onSelect, placeholder = 'Search by name, email, or phone…' }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }
    const t = setTimeout(() => {
      setLoading(true)
      getMembersApi({ search: query, limit: 8 })
        .then((res) => {
          const list = res.data?.data?.users || res.data?.data?.members || []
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

  return (
    <div className="st-search" ref={ref}>
      <svg className="st-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        type="text"
        className="st-search-input"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
      />

      {open && (
        <div className="st-search-dropdown">
          {loading && <div className="st-search-msg">Searching…</div>}
          {!loading && results.length === 0 && query.length >= 2 && (
            <div className="st-search-msg">No members found</div>
          )}
          {!loading &&
            results.map((m) => (
              <button
                key={m._id}
                type="button"
                className="st-search-item"
                onClick={() => handlePick(m)}
              >
                <div className="st-search-avatar">
                  {m.name?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
                </div>
                <div className="st-search-info">
                  <div className="st-search-name">{m.name}</div>
                  <div className="st-search-meta">{m.email} · {m.phone || 'No phone'}</div>
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  )
}

export default MemberSearchInput