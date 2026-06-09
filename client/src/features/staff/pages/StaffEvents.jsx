import { useState, useEffect, useCallback } from 'react'
import DashboardShell    from '../../../components/layout/DashboardShell'
import { getEventsApi }  from '../../event/services/event.api'
import {
  TrophyIcon, CalendarIcon, ClockIcon,
  CashIcon, UsersIcon, MapPinIcon,
  ExternalLinkIcon,
  getFacilityIcon,
} from '../components/StaffIcons'
import '../styles/staff.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const FILTERS = [
  { value: 'today',     label: 'Today'        },
  { value: 'upcoming',  label: 'Upcoming'     },
  { value: 'ongoing',   label: 'Live Now'     },
  { value: 'all',       label: 'All'          },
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

const fmtMoney = (n) => `Rs ${Number(n ?? 0).toLocaleString('en-IN')}`

// ─── Event Card ───────────────────────────────────────────────────────────────

const EventCard = ({ event: ev }) => {
  const Icon   = getFacilityIcon(ev.facilityId?.type)
  const isLive = ev.status === 'ongoing'

  return (
    <div className="st-event-card">

      {/* Poster */}
      <div className="st-event-poster">
        {ev.posterImage ? (
          <img src={ev.posterImage} alt={ev.name} loading="lazy" />
        ) : (
          <div className="st-event-poster-placeholder">
            <TrophyIcon />
          </div>
        )}

        {isLive && (
          <span className="st-event-live-badge">Live Now</span>
        )}
      </div>

      {/* Body */}
      <div className="st-event-body">
        <h3 className="st-event-name">{ev.name}</h3>

        <div className="st-event-facility">
          <div className="st-event-facility-icon">
            <Icon />
          </div>
          {ev.facilityId?.name ?? 'Facility'}
        </div>

        {/* Meta */}
        <div className="st-event-meta">
          <div className="st-event-meta-row">
            <CalendarIcon />
            <strong>{fmtDateRange(ev.startDate, ev.endDate)}</strong>
          </div>
          <div className="st-event-meta-row">
            <ClockIcon />
            <strong>
              {ev.blockType === 'time_range'
                ? `${ev.startTime} – ${ev.endTime}`
                : 'All day'
              }
            </strong>
          </div>
          {ev.registrationFee > 0 && (
            <div className="st-event-meta-row">
              <CashIcon />
              <strong>{fmtMoney(ev.registrationFee)} entry</strong>
            </div>
          )}
          {ev.maxParticipants && (
            <div className="st-event-meta-row">
              <UsersIcon />
              <strong>Max {ev.maxParticipants} participants</strong>
            </div>
          )}
        </div>

        {/* Description */}
        {ev.description && (
          <p className="st-event-desc">
            {ev.description.length > 100
              ? `${ev.description.slice(0, 100)}…`
              : ev.description
            }
          </p>
        )}

        {/* Organizer + contact */}
        {ev.organizer && (
          <div className="st-event-organizer">
            Organizer: <strong>{ev.organizer}</strong>
            {ev.contactPhone && (
              <> · <strong>{ev.contactPhone}</strong></>
            )}
          </div>
        )}

        {/* Registration link */}
        {ev.registrationLink && (
          <a
            href={ev.registrationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="st-btn st-btn-ghost"
            style={{ marginTop: 4, justifyContent: 'center', width: '100%' }}
          >
            <ExternalLinkIcon />
            Registration Link
          </a>
        )}
      </div>
    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const StaffEvents = () => {
  const [events,  setEvents]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('today')

  const load = useCallback(async () => {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]

    try {
      let params = { limit: 50 }

      if (filter === 'today') {
        params.from = today
        params.to   = today
        params.includeAll = true
      } else if (filter === 'upcoming') {
        // default backend behavior (upcoming + ongoing)
      } else if (filter === 'ongoing') {
        params.status     = 'ongoing'
        params.includeAll = true
      } else {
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

  const liveCount    = events.filter((e) => e.status === 'ongoing').length
  const todayCount   = events.filter((e) => {
    const today = new Date().toISOString().split('T')[0]
    return e.startDate <= today && e.endDate >= today
  }).length

  return (
    <DashboardShell>
      <div className="st-root">
        <div className="st-page">

          {/* Header */}
          <div className="st-header">
            <div className="st-header-left">
              <span className="st-eyebrow">Staff</span>
              <h1 className="st-title">Events & Tournaments</h1>
              <p className="st-subtitle">
                {liveCount > 0
                  ? `${liveCount} event${liveCount > 1 ? 's' : ''} live now`
                  : todayCount > 0
                  ? `${todayCount} event${todayCount > 1 ? 's' : ''} today`
                  : 'View scheduled events and facility blocks'
                }
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="st-filters">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={`st-filter${filter === f.value ? ' is-active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div className="st-skeleton-list">
              {[0,1,2].map((i) => (
                <div
                  key={i}
                  className="st-skeleton-row"
                  style={{ animationDelay: `${i * 80}ms`, height: 320 }}
                />
              ))}
            </div>
          ) : events.length === 0 ? (
            <div className="st-empty">
              <div className="st-empty-icon"><TrophyIcon /></div>
              <h3>No events to show</h3>
              <p>
                {filter === 'today'
                  ? "No events scheduled for today"
                  : filter === 'ongoing'
                  ? "No events live right now"
                  : "No events match this filter"
                }
              </p>
            </div>
          ) : (
            <div className="st-events-grid">
              {events.map((ev, i) => (
                <div
                  key={ev._id}
                  style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}
                >
                  <EventCard event={ev} />
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default StaffEvents