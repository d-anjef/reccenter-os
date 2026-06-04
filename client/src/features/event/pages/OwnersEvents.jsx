import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import DashboardShell from '../../../components/layout/DashboardShell'
import { getEventsApi, cancelEventApi } from '../services/event.api'
import { showApiError } from '../../../utils/showApiError'
import EventFormModal from '../components/EventForModal'
import '../event.styles.css'

const FACILITY_ICONS = {
  futsal: '⚽', swimming: '🏊', gym: '💪', cardio: '🏃', zumba: '💃',
}

const STATUS_META = {
  scheduled: { label: '📅 Scheduled', cls: 'ev-st-scheduled' },
  ongoing: { label: '🔴 Ongoing', cls: 'ev-st-ongoing' },
  completed: { label: '✓ Completed', cls: 'ev-st-completed' },
  cancelled: { label: '✕ Cancelled', cls: 'ev-st-cancelled' },
}

const FILTERS = [
  { value: 'upcoming', label: 'Upcoming & Ongoing' },
  { value: 'all', label: 'All' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Past' },
  { value: 'cancelled', label: 'Cancelled' },
]

const OwnerEvents = () => {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('upcoming')
  const [editing, setEditing] = useState(null) // event being edited
  const [creating, setCreating] = useState(false)
  const [cancelling, setCancelling] = useState(null) // event to cancel
  const [cancelReason, setCancelReason] = useState('')
  const [cancellingState, setCancellingState] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const params = { limit: 50 }
      if (filter === 'upcoming') {
        // default behavior — backend returns upcoming + ongoing
      } else if (filter === 'all') {
        params.includeAll = true
      } else {
        params.status = filter
        params.includeAll = true
      }

      const res = await getEventsApi(params)
      setEvents(res.data?.data?.events || [])
    } catch {
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filter])

  const handleCancel = async () => {
    if (!cancellingState && !cancelReason.trim()) {
      toast.error('Please provide a reason')
      return
    }
    setCancellingState(true)
    try {
      await cancelEventApi(cancelling._id, cancelReason)
      toast.success('Event cancelled')
      setCancelling(null)
      setCancelReason('')
      load()
    } catch (err) {
      showApiError(err, 'Could not cancel event')
    } finally {
      setCancellingState(false)
    }
  }

  const formatDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

  const formatDateRange = (start, end) => {
    if (start === end) return formatDate(start)
    return `${formatDate(start)} → ${formatDate(end)}`
  }

  return (
    <DashboardShell>
      <div className="ev-page">
        {/* Header */}
        <div className="ev-header">
          <div>
            <h1 className="ev-title">Events & Tournaments</h1>
            <p className="ev-subtitle">Block facility slots for events, tournaments, or maintenance</p>
          </div>
          <button className="ev-cta-btn" onClick={() => setCreating(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Event
          </button>
        </div>

        {/* Filters */}
        <div className="ev-filters">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`ev-filter ${filter === f.value ? 'is-active' : ''}`}
              onClick={() => setFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="ev-skeleton-grid">
            {[1, 2, 3].map((i) => <div key={i} className="ev-skel-card" />)}
          </div>
        ) : events.length === 0 ? (
          <div className="ev-empty">
            <div className="ev-empty-icon">🎪</div>
            <h3>No events yet</h3>
            <p>Create an event to block a facility for tournaments or special bookings</p>
            <button className="ev-cta-btn" onClick={() => setCreating(true)}>
              Create your first event
            </button>
          </div>
        ) : (
          <div className="ev-grid">
            {events.map((ev) => {
              const status = STATUS_META[ev.status] || { label: ev.status, cls: '' }
              return (
                <div key={ev._id} className="ev-card">
                  {ev.posterImage && (
                    <div className="ev-card-poster">
                      <img src={ev.posterImage} alt={ev.name} />
                      <span className={`ev-card-status ${status.cls}`}>{status.label}</span>
                    </div>
                  )}

                  <div className="ev-card-body">
                    {!ev.posterImage && (
                      <div className="ev-card-status-row">
                        <span className={`ev-card-status ${status.cls}`}>{status.label}</span>
                      </div>
                    )}

                    <h3 className="ev-card-name">{ev.name}</h3>

                    <div className="ev-card-facility">
                      <span className="ev-card-facility-icon">
                        {FACILITY_ICONS[ev.facilityId?.type] || '🏟️'}
                      </span>
                      {ev.facilityId?.name || 'Facility'}
                    </div>

                    <div className="ev-card-meta">
                      <div className="ev-card-meta-row">
                        <span>📅</span>
                        <strong>{formatDateRange(ev.startDate, ev.endDate)}</strong>
                      </div>
                      {ev.blockType === 'time_range' ? (
                        <div className="ev-card-meta-row">
                          <span>⏰</span>
                          <strong>{ev.startTime} – {ev.endTime}</strong>
                        </div>
                      ) : (
                        <div className="ev-card-meta-row">
                          <span>⏰</span>
                          <strong>All day</strong>
                        </div>
                      )}
                      {ev.registrationFee > 0 && (
                        <div className="ev-card-meta-row">
                          <span>💰</span>
                          <strong>Rs {ev.registrationFee} entry</strong>
                        </div>
                      )}
                      {ev.maxParticipants && (
                        <div className="ev-card-meta-row">
                          <span>👥</span>
                          <strong>Max {ev.maxParticipants} participants</strong>
                        </div>
                      )}
                    </div>

                    {ev.description && (
                      <p className="ev-card-desc">{ev.description.substring(0, 120)}{ev.description.length > 120 ? '…' : ''}</p>
                    )}

                    {ev.organizer && (
                      <div className="ev-card-organizer">
                        Organized by <strong>{ev.organizer}</strong>
                      </div>
                    )}

                    {(ev.status === 'scheduled' || ev.status === 'ongoing') && (
                      <div className="ev-card-actions">
                        <button className="ev-btn-ghost ev-btn-sm" onClick={() => setEditing(ev)}>
                          ✎ Edit
                        </button>
                        <button className="ev-btn-danger-ghost ev-btn-sm" onClick={() => { setCancelling(ev); setCancelReason('') }}>
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Create modal */}
        {creating && (
          <EventFormModal
            onClose={() => setCreating(false)}
            onSuccess={load}
          />
        )}

        {/* Edit modal */}
        {editing && (
          <EventFormModal
            event={editing}
            onClose={() => setEditing(null)}
            onSuccess={load}
          />
        )}

        {/* Cancel confirmation */}
        {cancelling && (
          <div className="ev-modal-overlay" onClick={() => setCancelling(null)}>
            <div className="ev-modal ev-modal-sm" onClick={(e) => e.stopPropagation()}>
              <div className="ev-modal-head">
                <h2>Cancel Event?</h2>
                <button className="ev-modal-close" onClick={() => setCancelling(null)}>×</button>
              </div>
              <div className="ev-modal-body">
                <p className="ev-cancel-warn">
                  Are you sure you want to cancel <strong>"{cancelling.name}"</strong>?
                  This will free up the blocked slots for member bookings.
                </p>
                <div className="ev-field">
                  <label>Reason (optional)</label>
                  <textarea
                    rows={3}
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Why is this event being cancelled?"
                  />
                </div>
              </div>
              <div className="ev-modal-foot">
                <button className="ev-btn-ghost" onClick={() => setCancelling(null)} disabled={cancellingState}>
                  Keep Event
                </button>
                <button className="ev-btn-danger" onClick={handleCancel} disabled={cancellingState}>
                  {cancellingState ? 'Cancelling…' : 'Yes, Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default OwnerEvents