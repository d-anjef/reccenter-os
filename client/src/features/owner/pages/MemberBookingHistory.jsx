import { useState, useEffect, useCallback } from 'react'
import { useParams, Link }                  from 'react-router-dom'
import DashboardShell from '../../../components/layout/DashboardShell.jsx'
import { ownerBookingsService }             from '../ownerBookings.service'
import BookingStatusBadge                   from '../components/BookingStatusBadge'
import '../owner.styles.css'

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
}

const StatCard = ({ label, value, sub }) => (
  <div className="ob-stat-card">
    <div className="ob-stat-value">{value}</div>
    <div className="ob-stat-label">{label}</div>
    {sub && <div className="ob-stat-sub">{sub}</div>}
  </div>
)

const MemberBookingHistory = () => {
  const { memberId }             = useParams()
  const [data,    setData]       = useState([])
  const [stats,   setStats]      = useState(null)
  const [meta,    setMeta]       = useState(null)
  const [loading, setLoading]    = useState(true)
  const [page,    setPage]       = useState(1)
  const [status,  setStatus]     = useState('')
  const [from,    setFrom]       = useState('')
  const [to,      setTo]         = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await ownerBookingsService.getMemberHistory(memberId, {
        page,
        limit: 20,
        ...(status && { status }),
        ...(from   && { from   }),
        ...(to     && { to     }),
      })
      const { bookings, meta: m, memberStats } = res.data.data
      setData(bookings)
      setMeta(m)
      setStats(memberStats)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [memberId, page, status, from, to])

  useEffect(() => { load() }, [load])

  return (
    <DashboardShell>
    <div className="ob-page">
      <div className="ob-header">
        <Link to="/owner/members" className="ob-back-link">← Back to Members</Link>
        <h1 className="ob-title">Member Booking History</h1>
      </div>

      {/* Stats */}
      {stats && (
        <div className="ob-stats-row">
          <StatCard label="Total Bookings" value={stats.totalBookings} />
          <StatCard label="Confirmed"      value={stats.confirmed} />
          <StatCard label="Completed"      value={stats.completed} />
          <StatCard label="No Shows"       value={stats.noShows} />
          <StatCard label="Cancelled"      value={stats.cancelled} />
          <StatCard
            label="Total Spent"
            value={`Rs ${stats.totalSpent.toLocaleString()}`}
          />
        </div>
      )}

      {/* Filters */}
      <div className="ob-filters">
        <select
          className="ob-filter-select"
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1) }}
        >
          <option value="">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no_show">No Show</option>
          <option value="pending_cash">Pending Cash</option>
        </select>
        <input
          type="date"
          className="ob-filter-input ob-filter-date"
          value={from}
          onChange={(e) => { setFrom(e.target.value); setPage(1) }}
        />
        <span className="ob-filter-sep">→</span>
        <input
          type="date"
          className="ob-filter-input ob-filter-date"
          value={to}
          onChange={(e) => { setTo(e.target.value); setPage(1) }}
        />
      </div>

      {loading && <div className="ob-loading">Loading history...</div>}

      {!loading && (
        <>
          <div className="ob-table-wrap">
            <table className="ob-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Facility</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Paid</th>
                  <th>Remaining</th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 && (
                  <tr>
                    <td colSpan={8} className="ob-empty">No bookings found.</td>
                  </tr>
                )}
                {data.map((b) => (
                  <tr key={b._id}>
                    <td>
                      <span className="ob-type-badge">
                        {BOOKING_TYPE_LABELS[b.bookingType] ?? b.bookingType}
                      </span>
                    </td>
                    <td>
  <div className="ob-facility-cell">
    <div className="ob-facility-name">{b.facilityId?.name ?? '—'}</div>
    {(b.facilityId?.sport || b.sideLabel) && (
      <div className="ob-facility-sub">
        {[b.facilityId?.sport, b.sideLabel].filter(Boolean).join(' · ')}
      </div>
    )}
  </div>
</td>
                    <td>{b.date}</td>
                    <td>
                      {b.startTime}
                      {b.endTime && b.endTime !== '23:59' ? `–${b.endTime}` : ''}
                    </td>
                    <td><BookingStatusBadge status={b.status} /></td>
                    <td>{b.paymentMethod ?? '—'}</td>
                    <td>Rs {(b.amountPaid ?? 0).toLocaleString()}</td>
                    <td>
                      {b.remainingAmount > 0
                        ? <span className="ob-remaining">Rs {b.remainingAmount.toLocaleString()}</span>
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="ob-pagination">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                ← Prev
              </button>
              <span>Page {meta.page} of {meta.totalPages} ({meta.total} total)</span>
              <button
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
    </DashboardShell>
  )
}

export default MemberBookingHistory