import { useState, useEffect, useCallback } from 'react'
import DashboardShell    from '../../../components/layout/DashboardShell'
import toast             from 'react-hot-toast'
import { getEventsApi, cancelEventApi } from '../services/event.api'
import { showApiError }  from '../../../utils/showApiError'
import EventFormModal    from '../components/EventForModal'
import {
  PlusIcon, TrophyIcon, CloseIcon,
  CalendarIcon, ClockIcon, UsersIcon,
  MoneyIcon, AlertIcon, getFacilityIcon,
} from '../components/EventIcons'
import '../event.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_META = {
  scheduled: { label: 'Scheduled', cls: 'ev-st-scheduled' },
  ongoing  : { label: 'Ongoing',   cls: 'ev-st-ongoing'   },
  completed: { label: 'Completed', cls: 'ev-st-completed' },
  cancelled: { label: 'Cancelled', cls: 'ev-st-cancelled' },
}

const FILTERS = [
  { value: 'upcoming',  label: 'Upcoming'  },
  { value: 'all',       label: 'All'       },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing',   label: 'Live Now'  },
  { value: 'completed', label: 'Past'      },
  { value: 'cancelled', label: 'Cancelled' },
]

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const fmtDateRange = (start, end) => {
  if (!start) return '—'
  if (start === end || !end) return fmtDate(start)
  return `${fmtDate(start)} → ${fmtDate(end)}`
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const EventSkeletons = () => (
  <div className="ev-skeleton-grid">
    {[0,1,2].map((i) => (
      <div
        key={i}
        className="ev-skel-card"
        style={{ animationDelay: `${i * 80}ms` }}
      />
    ))}
  </div>
)

// ─── Event Card ───────────────────────────────────────────────────────────────

const EventCard = ({ event: ev, onEdit, onCancel }) => {
  const status = STATUS_META[ev.status] ?? { label: ev.status, cls: '' }
  const Icon   = getFacilityIcon(ev.facilityId?.type)
  const canAct = ['scheduled', 'ongoing'].includes(ev.status)

  return (
    <div className="ev-card">
      {/* Poster */}
      {ev.posterImage && (
        <div className="ev-card-poster">
          <img src={ev.posterImage} alt={ev.name} loading="lazy" />
          <span className={`ev-status ${status.cls}`}>{status.label}</span>
        </div>
      )}

      <div className="ev-card-body">
        {/* Status (no poster) */}
        {!ev.posterImage && (
          <div className="ev-card-status-row">
            <span className={`ev-status ${status.cls}`}>{status.label}</span>
          </div>
        )}

        {/* Name */}
        <h3 className="ev-card-name">{ev.name}</h3>

        {/* Facility */}
        <div className="ev-card-facility">
          <div className="ev-card-facility-icon">
            <Icon />
          </div>
          {ev.facilityId?.name ?? 'Facility'}
        </div>

        {/* Meta */}
        <div className="ev-card-meta">
          <div className="ev-card-meta-row">
            <CalendarIcon />
            <strong>{fmtDateRange(ev.startDate, ev.endDate)}</strong>
          </div>

          <div className="ev-card-meta-row">
            <ClockIcon />
            <strong>
              {ev.blockType === 'time_range'
                ? `${ev.startTime} – ${ev.endTime}`
                : 'All day'
              }
            </strong>
          </div>

          {ev.registrationFee > 0 && (
            <div className="ev-card-meta-row">
              <MoneyIcon />
              <strong>Rs {ev.registrationFee.toLocaleString()} entry fee</strong>
            </div>
          )}

          {ev.maxParticipants && (
            <div className="ev-card-meta-row">
              <UsersIcon />
              <strong>Max {ev.maxParticipants} participants</strong>
            </div>
          )}
        </div>

        {/* Description */}
        {ev.description && (
          <p className="ev-card-desc">
            {ev.description.length > 120
              ? `${ev.description.slice(0, 120)}…`
              : ev.description
            }
          </p>
        )}

        {/* Organizer */}
        {ev.organizer && (
          <div className="ev-card-organizer">
            Organized by <strong>{ev.organizer}</strong>
          </div>
        )}

        {/* Actions */}
        {canAct && (
          <div className="ev-card-actions">
            <button
              className="ev-btn-ghost ev-btn-sm"
              onClick={() => onEdit(ev)}
            >
              <EditIcon />
              Edit
            </button>
            <button
              className="ev-btn-danger-ghost ev-btn-sm"
              onClick={() => onCancel(ev)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Cancel Modal ─────────────────────────────────────────────────────────────

const CancelModal = ({ event: ev, onClose, onConfirm, loading }) => {
  const [reason, setReason] = useState('')

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="ev-modal-overlay" onClick={onClose}>
      <div
        className="ev-modal ev-modal-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ev-modal-handle" />

        <div className="ev-modal-head">
          <div className="ev-modal-head-title">
            <div className="ev-modal-title">Cancel Event</div>
            <div className="ev-modal-subtitle">This will free up all blocked slots</div>
          </div>
          <button className="ev-modal-close" onClick={onClose} type="button">
            <CloseIcon />
          </button>
        </div>

        <div className="ev-modal-body">
          <p className="ev-cancel-warn">
            Are you sure you want to cancel <strong>"{ev.name}"</strong>?
            Members will be able to book the facility again.
          </p>

          <div className="ev-field">
            <label className="ev-label">
              Reason
              <span className="ev-label-hint">Optional</span>
            </label>
            <textarea
              className="ev-input ev-textarea"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why is this event being cancelled?"
            />
          </div>
        </div>

        <div className="ev-modal-foot">
          <button
            className="ev-btn-ghost"
            onClick={onClose}
            disabled={loading}
          >
            Keep Event
          </button>
          <button
            className="ev-btn-danger"
            onClick={() => onConfirm(reason)}
            disabled={loading}
          >
            {loading ? 'Cancelling…' : 'Yes, Cancel'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const OwnerEvents = () => {
  const [events,    setEvents]    = useState([])
  const [loading,   setLoading]   = useState(true)
  const [filter,    setFilter]    = useState('upcoming')
  const [creating,  setCreating]  = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [cancelling,setCancelling]= useState(null)
  const [cancelBusy,setCancelBusy]= useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: 50 }
      if (filter === 'upcoming') {
        // default backend behaviour
      } else if (filter === 'all') {
        params.includeAll = true
      } else {
        params.status     = filter
        params.includeAll = true
      }

      const res = await getEventsApi(params)
      setEvents(res.data?.data?.events ?? [])
    } catch {
      setEvents([])
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { load() }, [load])

  const handleCancelConfirm = async (reason) => {
    setCancelBusy(true)
    try {
      await cancelEventApi(cancelling._id, reason)
      toast.success('Event cancelled')
      setCancelling(null)
      load()
    } catch (err) {
      showApiError(err, 'Could not cancel event')
    } finally {
      setCancelBusy(false)
    }
  }

  const scheduledCount = events.filter((e) => e.status === 'scheduled').length
  const ongoingCount   = events.filter((e) => e.status === 'ongoing').length

  return (
    <DashboardShell>
      <div className="ev-root">
        <div className="ev-page">

          {/* ── Header ── */}
          <div className="ev-header">
            <div className="ev-header-left">
              <span className="ev-eyebrow">Management</span>
              <h1 className="ev-title">Events & Tournaments</h1>
              {!loading && (
                <p className="ev-subtitle">
                  {scheduledCount > 0 && `${scheduledCount} scheduled`}
                  {scheduledCount > 0 && ongoingCount > 0 && ' · '}
                  {ongoingCount > 0 && `${ongoingCount} live now`}
                  {scheduledCount === 0 && ongoingCount === 0 && 'Block facility slots for events'}
                </p>
              )}
            </div>
            <button
              className="ev-cta-btn"
              onClick={() => setCreating(true)}
            >
              <PlusIcon />
              New Event
            </button>
          </div>

          {/* ── Filters ── */}
          <div className="ev-filters">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={`ev-filter${filter === f.value ? ' is-active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Content ── */}
          {loading ? (
            <EventSkeletons />
          ) : events.length === 0 ? (
            <div className="ev-empty">
              <div className="ev-empty-icon"><TrophyIcon /></div>
              <div className="ev-empty-title">No events yet</div>
              <div className="ev-empty-desc">
                Create an event to block a facility for tournaments,
                maintenance, or special bookings.
              </div>
              <button
                className="ev-cta-btn"
                onClick={() => setCreating(true)}
                style={{ marginTop: 8 }}
              >
                <PlusIcon />
                Create First Event
              </button>
            </div>
          ) : (
            <div className="ev-grid">
              {events.map((ev) => (
                <EventCard
                  key={ev._id}
                  event={ev}
                  onEdit={setEditing}
                  onCancel={setCancelling}
                />
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ── Create Modal ── */}
      {creating && (
        <EventFormModal
          onClose={() => setCreating(false)}
          onSuccess={load}
        />
      )}

      {/* ── Edit Modal ── */}
      {editing && (
        <EventFormModal
          event={editing}
          onClose={() => setEditing(null)}
          onSuccess={load}
        />
      )}

      {/* ── Cancel Modal ── */}
      {cancelling && (
        <CancelModal
          event={cancelling}
          onClose={() => setCancelling(null)}
          onConfirm={handleCancelConfirm}
          loading={cancelBusy}
        />
      )}
    </DashboardShell>
  )
}

export default OwnerEvents