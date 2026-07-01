import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, Link }            from 'react-router-dom'
import DashboardShell                       from '../../../components/layout/DashboardShell.jsx'
import { ownerBookingsService }             from '../ownerBookings.service'
import BookingStatusBadge                   from '../components/BookingStatusBadge'
import '../owner.styles.css'

// ─── Constants ───────────────────────────────────────────────────────────────

const TABS = [
  { key: 'all',           label: 'All Bookings'   },
  { key: 'calendar',      label: 'Calendar'        },
  { key: 'cancellations', label: 'Cancellations'  },
]

const CATEGORY_OPTIONS = [
  { value: '',         label: 'All Facilities' },
  { value: 'futsal',   label: 'Futsal'         },
  { value: 'swimming', label: 'Swimming'       },
  { value: 'gym',      label: 'Gym'            },
  { value: 'cardio',   label: 'Cardio'         },
  { value: 'zumba',    label: 'Zumba'          },
]

const STATUS_OPTIONS = [
  { value: '',                          label: 'All Statuses'          },
  { value: 'confirmed',                 label: 'Confirmed'             },
  { value: 'pending_cash',              label: 'Pending Cash'          },
  { value: 'pending_bank_verification', label: 'Pending Bank Transfer' },
  { value: 'pending',                   label: 'Pending Online'        },
  { value: 'tentative',                 label: 'Tentative'             },
  { value: 'cancelled',                 label: 'Cancelled'             },
  { value: 'completed',                 label: 'Completed'             },
  { value: 'no_show',                   label: 'No Show'               },
]

const BOOKING_TYPE_LABELS = {
  futsal_slot      : 'Futsal Slot',
  futsal_recurring : 'Recurring Futsal',
  swimming_ticket  : 'Swimming Ticket',
  swimming_training: 'Swimming Training',
  gym_daypass      : 'Gym Day Pass',
  gym_membership   : 'Gym Membership',
  cardio_slot      : 'Cardio Slot',
  cardio_daypass   : 'Cardio Day Pass',
  cardio_membership: 'Cardio Membership',
  zumba_enrollment : 'Zumba Enrollment',
  zumba_membership : 'Zumba Membership',
  walkin           : 'Walk-in',
}

// ─── Today's date helper ─────────────────────────────────────────────────────

const todayStr = () => new Date().toISOString().split('T')[0]

// ─── Summary Cards ────────────────────────────────────────────────────────────

const SummaryCards = ({ summary, totals }) => {
  const categories = [
    { key: 'futsal',   label: 'Futsal',   icon: '⚽' },
    { key: 'swimming', label: 'Swimming', icon: '🏊' },
    { key: 'gym',      label: 'Gym',      icon: '🏋️' },
    { key: 'cardio',   label: 'Cardio',   icon: '🚴' },
    { key: 'zumba',    label: 'Zumba',    icon: '💃' },
  ]

  return (
    <div className="ob-summary-grid">
      {/* Total card */}
      <div className="ob-summary-card ob-summary-total">
        <div className="ob-summary-icon">📊</div>
        <div className="ob-summary-body">
          <div className="ob-summary-label">This Month Total</div>
          <div className="ob-summary-value">{totals.monthly.total}</div>
          <div className="ob-summary-sub">
            <span className="ob-pill confirmed">{totals.monthly.confirmed} confirmed</span>
            <span className="ob-pill pending">{totals.monthly.pending} pending</span>
            <span className="ob-pill cancelled">{totals.monthly.cancelled} cancelled</span>
          </div>
          <div className="ob-summary-revenue">Rs {totals.revenue.toLocaleString()} collected</div>
        </div>
      </div>

      {categories.map(({ key, label, icon }) => {
        const data = summary[key]
        if (!data) return null
        return (
          <div key={key} className="ob-summary-card">
            <div className="ob-summary-icon">{icon}</div>
            <div className="ob-summary-body">
              <div className="ob-summary-label">{label}</div>
              <div className="ob-summary-value">{data.monthly.total}</div>
              <div className="ob-summary-sub">
                <span className="ob-pill confirmed">{data.monthly.confirmed}</span>
                <span className="ob-pill pending">{data.monthly.pending}</span>
                <span className="ob-pill cancelled">{data.monthly.cancelled}</span>
              </div>
              <div className="ob-summary-today">
                Today: {data.today.total} ({data.today.confirmed} confirmed)
              </div>
              <div className="ob-summary-revenue">Rs {data.revenue.toLocaleString()}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ─── Filters Bar ─────────────────────────────────────────────────────────────

const FiltersBar = ({ filters, onChange, onClear }) => (
  <div className="ob-filters">
    <input
      className="ob-filter-input"
      placeholder="Search member name, email, phone..."
      value={filters.search}
      onChange={(e) => onChange('search', e.target.value)}
    />

    <select
      className="ob-filter-select"
      value={filters.category}
      onChange={(e) => onChange('category', e.target.value)}
    >
      {CATEGORY_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>

    <select
      className="ob-filter-select"
      value={filters.status}
      onChange={(e) => onChange('status', e.target.value)}
    >
      {STATUS_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>

    <input
      type="date"
      className="ob-filter-input ob-filter-date"
      value={filters.from}
      onChange={(e) => onChange('from', e.target.value)}
    />
    <span className="ob-filter-sep">→</span>
    <input
      type="date"
      className="ob-filter-input ob-filter-date"
      value={filters.to}
      onChange={(e) => onChange('to', e.target.value)}
    />

    <button className="ob-filter-clear" onClick={onClear}>
      Clear
    </button>
  </div>
)

// ─── Bookings Table ───────────────────────────────────────────────────────────

const BookingsTable = ({ bookings, loading }) => {
  if (loading) return <div className="ob-loading">Loading bookings...</div>
  if (!bookings.length) return <div className="ob-empty">No bookings found for these filters.</div>

  return (
    <div className="ob-table-wrap">
      <table className="ob-table">
        <thead>
          <tr>
            <th>Member</th>
            <th>Type</th>
            <th>Facility</th>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Payment</th>
            <th>Amount</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td>
                <div className="ob-member-cell">
                  <div className="ob-member-name">
                    {b.memberId?.name ?? 'Walk-in'}
                  </div>
                  <div className="ob-member-contact">
                    {b.memberId?.phone ?? b.memberId?.email ?? '—'}
                  </div>
                </div>
              </td>
              <td>
                <span className="ob-type-badge">
                  {BOOKING_TYPE_LABELS[b.bookingType] ?? b.bookingType}
                </span>
              </td>
              <td>{b.facilityId?.name ?? '—'}</td>
              <td className="ob-date-cell">{b.date}</td>
              <td className="ob-time-cell">
                {b.startTime}
                {b.endTime && b.endTime !== '23:59' ? `–${b.endTime}` : ''}
              </td>
              <td>
                <BookingStatusBadge status={b.status} />
              </td>
              <td className="ob-payment-cell">
                {b.paymentMethod ?? '—'}
              </td>
              <td className="ob-amount-cell">
                <div>Rs {(b.totalAmount ?? 0).toLocaleString()}</div>
                {b.remainingAmount > 0 && (
                  <div className="ob-remaining">
                    Due: Rs {b.remainingAmount.toLocaleString()}
                  </div>
                )}
              </td>
              <td>
                {b.memberId?._id && (
                  <Link
                    to={`/owner/members/${b.memberId._id}`}
                    className="ob-link-btn"
                  >
                    View Member
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Pagination ───────────────────────────────────────────────────────────────

const Pagination = ({ meta, onPage }) => {
  if (!meta || meta.totalPages <= 1) return null
  return (
    <div className="ob-pagination">
      <button
        disabled={meta.page <= 1}
        onClick={() => onPage(meta.page - 1)}
      >
        ← Prev
      </button>
      <span>Page {meta.page} of {meta.totalPages} ({meta.total} total)</span>
      <button
        disabled={meta.page >= meta.totalPages}
        onClick={() => onPage(meta.page + 1)}
      >
        Next →
      </button>
    </div>
  )
}

// ─── Calendar View ────────────────────────────────────────────────────────────

const CalendarView = () => {
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - d.getDay() + 1) // Monday
    return d.toISOString().split('T')[0]
  })
  const [calData, setCalData] = useState(null)
  const [loading, setLoading] = useState(false)

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    return d.toISOString().split('T')[0]
  })

  const weekEnd = weekDates[6]

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await ownerBookingsService.getCalendar({
        from: weekStart,
        to  : weekEnd,
      })
      setCalData(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [weekStart, weekEnd])

  useEffect(() => { load() }, [load])

  const prevWeek = () => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() - 7)
    setWeekStart(d.toISOString().split('T')[0])
  }

  const nextWeek = () => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + 7)
    setWeekStart(d.toISOString().split('T')[0])
  }

  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const today    = todayStr()

  return (
    <div className="ob-calendar">
      <div className="ob-cal-nav">
        <button onClick={prevWeek}>← Prev Week</button>
        <span className="ob-cal-range">
          {weekStart} — {weekEnd}
        </span>
        <button onClick={nextWeek}>Next Week →</button>
      </div>

      {loading && <div className="ob-loading">Loading calendar...</div>}

      {!loading && calData && (
        <div className="ob-cal-grid">
          {weekDates.map((date, i) => {
            const dayData  = calData.calendar?.[date] ?? {}
            const facilities = Object.values(dayData)
            const isToday  = date === today

            return (
              <div
                key={date}
                className={`ob-cal-day${isToday ? ' ob-cal-today' : ''}`}
              >
                <div className="ob-cal-day-header">
                  <span className="ob-cal-day-name">{dayNames[i]}</span>
                  <span className="ob-cal-day-date">{date.slice(5)}</span>
                </div>

                {facilities.length === 0 && (
                  <div className="ob-cal-empty">No bookings</div>
                )}

                {facilities.map((fac) => (
                  <div key={fac.facility?._id} className="ob-cal-facility">
                    <div className="ob-cal-fac-name">{fac.facility?.name}</div>
                    {fac.slots.map((slot) => (
                      <div
                        key={slot._id}
                        className={`ob-cal-slot ob-slot-${slot.status}`}
                        title={`${slot.member?.name ?? 'Unknown'} | ${slot.status}`}
                      >
                        <span className="ob-cal-slot-time">
                          {slot.startTime}–{slot.endTime}
                        </span>
                        <span className="ob-cal-slot-member">
                          {slot.member?.name ?? slot.bookingType}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Cancellations Tab ────────────────────────────────────────────────────────

const CancellationsTab = () => {
  const [data,    setData]    = useState([])
  const [meta,    setMeta]    = useState(null)
  const [loading, setLoading] = useState(false)
  const [page,    setPage]    = useState(1)
  const [from,    setFrom]    = useState('')
  const [to,      setTo]      = useState('')
  const [emergency, setEmergency] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await ownerBookingsService.getCancellations({
        page,
        limit: 20,
        ...(from        && { from }),
        ...(to          && { to   }),
        ...(emergency   && { isEmergency: emergency }),
      })
      setData(res.data.data.cancellations)
      setMeta(res.data.data.meta)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, from, to, emergency])

  useEffect(() => { load() }, [load])

  return (
    <div className="ob-cancellations">
      {/* Filters */}
      <div className="ob-filters">
        <input
          type="date"
          className="ob-filter-input ob-filter-date"
          value={from}
          onChange={(e) => { setFrom(e.target.value); setPage(1) }}
          placeholder="From"
        />
        <span className="ob-filter-sep">→</span>
        <input
          type="date"
          className="ob-filter-input ob-filter-date"
          value={to}
          onChange={(e) => { setTo(e.target.value); setPage(1) }}
        />
        <select
          className="ob-filter-select"
          value={emergency}
          onChange={(e) => { setEmergency(e.target.value); setPage(1) }}
        >
          <option value="">All Cancellations</option>
          <option value="true">Emergency Only</option>
        </select>
      </div>

      {loading && <div className="ob-loading">Loading...</div>}

      {!loading && (
        <div className="ob-table-wrap">
          <table className="ob-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Booking Type</th>
                <th>Facility</th>
                <th>Booking Date</th>
                <th>Cancelled At</th>
                <th>Cancelled By</th>
                <th>Reason</th>
                <th>Amount Paid</th>
                <th>Refund Status</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td colSpan={9} className="ob-empty">No cancellations found.</td>
                </tr>
              )}
              {data.map((b) => (
                <tr key={b._id} className={b.emergencyCancel?.isEmergency ? 'ob-row-emergency' : ''}>
                  <td>
                    <div className="ob-member-name">{b.memberId?.name ?? '—'}</div>
                    <div className="ob-member-contact">{b.memberId?.phone ?? ''}</div>
                  </td>
                  <td>{BOOKING_TYPE_LABELS[b.bookingType] ?? b.bookingType}</td>
                  <td>{b.facilityId?.name ?? '—'}</td>
                  <td>{b.date}</td>
                  <td>{b.cancelledAt ? new Date(b.cancelledAt).toLocaleString() : '—'}</td>
                  <td>
                    {b.cancelledBy?.name ?? '—'}
                    {b.cancelledBy?.role && (
                      <span className="ob-role-tag"> ({b.cancelledBy.role})</span>
                    )}
                  </td>
                  <td>
                    <div className="ob-reason">
                      {b.emergencyCancel?.isEmergency && (
                        <span className="ob-emergency-tag">🚨 Emergency</span>
                      )}
                      {b.cancellationReason ?? '—'}
                    </div>
                  </td>
                  <td>
                    {b.amountPaid > 0
                      ? `Rs ${b.amountPaid.toLocaleString()}`
                      : '—'}
                  </td>
                  <td>
                    <span className={`ob-refund-badge ob-refund-${b.refundStatus}`}>
                      {b.refundStatus === 'refunded'      && '✓ Refunded'}
                      {b.refundStatus === 'pending_refund' && '⚠ Pending Refund'}
                      {b.refundStatus === 'no_payment'    && '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPage={setPage} />
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const OwnerBookingsHub = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') ?? 'all'

  const [summary, setSummary] = useState(null)
  const [summaryLoading, setSummaryLoading] = useState(true)

  // All bookings state
  const [bookings, setBookings] = useState([])
  const [meta,     setMeta]     = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [page,     setPage]     = useState(1)
  const [filters,  setFilters]  = useState({
    search  : '',
    category: '',
    status  : '',
    from    : '',
    to      : '',
  })

  // Load summary once on mount
  useEffect(() => {
    ownerBookingsService.getSummary()
      .then((res) => setSummary(res.data.data))
      .catch(console.error)
      .finally(() => setSummaryLoading(false))
  }, [])

  // Load bookings when filters/page change
  const loadBookings = useCallback(async () => {
    if (activeTab !== 'all') return
    setLoading(true)
    try {
      const params = {
        page,
        limit: 20,
        ...(filters.search   && { search:   filters.search   }),
        ...(filters.category && { category: filters.category }),
        ...(filters.status   && { status:   filters.status   }),
        ...(filters.from     && { from:     filters.from     }),
        ...(filters.to       && { to:       filters.to       }),
      }
      const res = await ownerBookingsService.getAll(params)
      setBookings(res.data.data.bookings)
      setMeta(res.data.data.meta)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [activeTab, page, filters])

  useEffect(() => { loadBookings() }, [loadBookings])

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const handleClearFilters = () => {
    setFilters({ search: '', category: '', status: '', from: '', to: '' })
    setPage(1)
  }

  const setTab = (tab) => {
    setSearchParams({ tab })
  }

  return (
    <DashboardShell>
          <div className="ob-page">
      <div className="ob-header">
        <h1 className="ob-title">Booking Management</h1>
      </div>

      {/* Summary Cards */}
      {summaryLoading && <div className="ob-loading">Loading summary...</div>}
      {!summaryLoading && summary && (
        <SummaryCards summary={summary.summary} totals={summary.totals} />
      )}

      {/* Tabs */}
      <div className="ob-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`ob-tab${activeTab === tab.key ? ' ob-tab-active' : ''}`}
            onClick={() => setTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'all' && (
        <div className="ob-tab-content">
          <FiltersBar
            filters={filters}
            onChange={handleFilterChange}
            onClear={handleClearFilters}
          />
          <BookingsTable bookings={bookings} loading={loading} />
          <Pagination meta={meta} onPage={setPage} />
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="ob-tab-content">
          <CalendarView />
        </div>
      )}

      {activeTab === 'cancellations' && (
        <div className="ob-tab-content">
          <CancellationsTab />
        </div>
      )}
    </div>
    </DashboardShell>
  )
}

export default OwnerBookingsHub