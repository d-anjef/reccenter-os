import { useState, useEffect, useCallback } from 'react'
import { Link }             from 'react-router-dom'
import DashboardShell       from '../../../components/layout/DashboardShell'
import { getBookingsApi }   from '../services/booking.api'
import {
  getFacilityIcon, CalendarIcon,
  PlusIcon, ArrowRightIcon, RepeatIcon,
} from '../components/BookingIcons'
import '../booking.styles.css'

// ─── Config ───────────────────────────────────────────────────────────────────

const STATUS_META = {
  confirmed                : { label: 'Confirmed',       cls: 'bk-st-confirmed' },
  pending                  : { label: 'Pending',         cls: 'bk-st-pending'   },
  pending_cash             : { label: 'Pay at Counter',  cls: 'bk-st-cash'      },
  pending_bank_verification: { label: 'Bank Pending',    cls: 'bk-st-bank'      },
  completed                : { label: 'Completed',       cls: 'bk-st-completed' },
  cancelled                : { label: 'Cancelled',       cls: 'bk-st-cancelled' },
  refunded                 : { label: 'Refunded',        cls: 'bk-st-refunded'  },
}

const TYPE_LABELS = {
  futsal_slot        : 'Futsal Slot',
  futsal_recurring   : 'Futsal Recurring',
  cardio_slot        : 'Cardio',
  swimming_ticket    : 'Swimming',
  swimming_training  : 'Swim Training',
  gym_daypass        : 'Gym Day Pass',
  cardio_daypass     : 'Cardio Day Pass',
  zumba_enrollment   : 'Zumba Class',
  gym_membership     : 'Gym Membership',
  cardio_membership  : 'Cardio Membership',
  zumba_membership   : 'Zumba Membership',
}

const FILTERS = [
  { value: 'all',                       label: 'All'          },
  { value: 'confirmed',                 label: 'Confirmed'    },
  { value: 'pending',                   label: 'Pending'      },
  { value: 'pending_cash',              label: 'Pay at Counter'},
  { value: 'pending_bank_verification', label: 'Bank Pending' },
  { value: 'completed',                 label: 'Completed'    },
  { value: 'cancelled',                 label: 'Cancelled'    },
  { value: 'recurring',                 label: 'Recurring'    },
]

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  }) : '—'

const fmtTime = (b) => {
  if (b.bookingType?.endsWith('_membership')) return 'Full access'
  if (b.bookingType?.endsWith('_daypass'))    return 'All day'
  if (b.startTime && b.endTime) return `${b.startTime} – ${b.endTime}`
  if (b.startTime)              return b.startTime
  return '—'
}

const isRecurring = (b) =>
  b.bookingType === 'futsal_recurring' || !!b.recurringConfig

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const TableSkeleton = () => (
  <div className="bk-skeleton-rows">
    {[0,1,2,3,4].map((i) => (
      <div
        key={i}
        className="bk-skeleton-row"
        style={{ animationDelay: `${i * 60}ms` }}
      />
    ))}
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filter === 'recurring') {
        params.bookingType = 'futsal_recurring'
      } else if (filter !== 'all') {
        params.status = filter
      }
      const res = await getBookingsApi(params)
      setBookings(res.data?.data?.bookings ?? [])
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { load() }, [load])

  const pendingCount = bookings.filter((b) =>
    ['pending','pending_cash','pending_bank_verification'].includes(b.status)
  ).length

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="bk-page">

          {/* ── Header ── */}
          <div className="bk-header">
            <div className="bk-header-left">
              <span className="bk-eyebrow">My Account</span>
              <h1 className="bk-title">My Bookings</h1>
              {!loading && (
                <p className="bk-subtitle">
                  {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
                  {pendingCount > 0 && ` · ${pendingCount} pending`}
                </p>
              )}
            </div>
            <Link to="/member/book" className="bk-btn bk-btn-primary">
              <PlusIcon />
              New Booking
            </Link>
          </div>

          {/* ── Filters ── */}
          <div className="bk-filter-bar">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                className={`bk-filter-btn${filter === f.value ? ' active' : ''}`}
                onClick={() => setFilter(f.value)}
              >
                {f.value === 'recurring' && <RepeatIcon />}
                {f.label}
              </button>
            ))}
          </div>

          {/* ── Table / Skeleton / Empty ── */}
          {loading ? (
            <TableSkeleton />
          ) : bookings.length > 0 ? (
            <div className="bk-table-wrap">
              <div style={{ overflowX: 'auto' }}>
                <table className="bk-table">
                  <thead>
                    <tr>
                      <th>Facility</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b, i) => {
                      const Icon   = getFacilityIcon(b.facilityId?.type)
                      const meta   = STATUS_META[b.status] ?? { label: b.status, cls: '' }
                      const recur  = isRecurring(b)

                      return (
                        <tr
                          key={b._id}
                          style={{ animationDelay: `${Math.min(i * 25, 250)}ms` }}
                        >
                          {/* Facility */}
                          <td>
                            <div className="bk-facility-cell">
                              <div className="bk-facility-icon">
                                <Icon />
                              </div>
                              <div className="bk-facility-name">
                                {b.facilityId?.name ?? 'N/A'}
                              </div>
                            </div>
                          </td>

                          {/* Type */}
                          <td>
                            <span className={`bk-type-pill${recur ? ' recurring' : ''}`}>
                              {recur && <RepeatIcon />}
                              {TYPE_LABELS[b.bookingType] ?? b.bookingType}
                            </span>
                          </td>

                          {/* Date */}
                          <td style={{ fontSize: 12, color: 'var(--bk-text-3)', fontVariantNumeric: 'tabular-nums' }}>
                            {fmtDate(b.date)}
                          </td>

                          {/* Time */}
                          <td style={{ fontSize: 12, color: 'var(--bk-text-3)' }}>
                            {fmtTime(b)}
                          </td>

                          {/* Amount */}
                          <td>
                            <span className="bk-amount">
                              Rs {(b.totalAmount ?? b.amountPaid ?? 0).toLocaleString()}
                            </span>
                          </td>

                          {/* Status */}
                          <td>
                            <span className={`bk-status ${meta.cls}`}>
                              {meta.label}
                            </span>
                          </td>

                          {/* View */}
                          <td>
                            <Link
                              to={`/member/bookings/${b._id}`}
                              className="bk-view-link"
                            >
                              View
                              <ArrowRightIcon />
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="bk-empty">
              <div className="bk-empty-icon"><CalendarIcon /></div>
              <div className="bk-empty-title">
                No {filter !== 'all' ? filter.replace(/_/g, ' ') : ''} bookings yet
              </div>
              <div className="bk-empty-desc">
                Start by booking your next facility session.
              </div>
              <Link
                to="/member/book"
                className="bk-btn bk-btn-primary"
                style={{ marginTop: 12 }}
              >
                <PlusIcon />
                Make a Booking
              </Link>
            </div>
          )}

        </div>
      </div>
    </DashboardShell>
  )
}

export default MyBookings