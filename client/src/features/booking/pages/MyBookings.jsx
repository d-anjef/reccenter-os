import { useState, useEffect, useCallback } from 'react'
import { Link }             from 'react-router-dom'
import toast                from 'react-hot-toast'
import DashboardShell       from '../../../components/layout/DashboardShell'
import {
  getBookingsApi,
  cancelBookingApi,
  getMyWaitlistApi,
  confirmWaitlistOfferApi,
  declineWaitlistOfferApi,
} from '../services/booking.api'
import {
  getFacilityIcon, CalendarIcon,
  PlusIcon, ArrowRightIcon, RepeatIcon,
} from '../components/BookingIcons'
import TentativeBookingBanner   from '../components/TentativeBookingBanner'
import CancellationCutoffModal  from '../components/CancellationCutoffModal'
import '../booking.styles.css'

const STATUS_META = {
  tentative                : { label: 'Tentative',       cls: 'bk-st-tentative' },
  confirmed                : { label: 'Confirmed',       cls: 'bk-st-confirmed' },
  pending                  : { label: 'Pending',         cls: 'bk-st-pending'   },
  pending_cash             : { label: 'Pay at Counter',  cls: 'bk-st-cash'      },
  pending_bank_verification: { label: 'Bank Pending',    cls: 'bk-st-bank'      },
  completed                : { label: 'Completed',       cls: 'bk-st-completed' },
  cancelled                : { label: 'Cancelled',       cls: 'bk-st-cancelled' },
  no_show                  : { label: 'No Show',         cls: 'bk-st-noshow'    },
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
  { value: 'all',                       label: 'All'           },
  { value: 'tentative',                 label: 'Tentative'     },
  { value: 'confirmed',                 label: 'Confirmed'     },
  { value: 'pending',                   label: 'Pending'       },
  { value: 'pending_cash',              label: 'Pay at Counter'},
  { value: 'pending_bank_verification', label: 'Bank Pending'  },
  { value: 'completed',                 label: 'Completed'     },
  { value: 'cancelled',                 label: 'Cancelled'     },
  { value: 'recurring',                 label: 'Recurring'     },
]

const CANCELLABLE_STATUSES = [
  'tentative', 'confirmed', 'pending', 'pending_cash', 'pending_bank_verification',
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

const MyBookings = () => {
  const [bookings, setBookings]               = useState([])
  const [loading, setLoading]                 = useState(true)
  const [filter, setFilter]                   = useState('all')
  const [cancellingId, setCancellingId]       = useState(null)
  const [cutoffInfo, setCutoffInfo]           = useState(null)
  const [cancelTarget, setCancelTarget]       = useState(null)
  const [waitlistEntries, setWaitlistEntries] = useState([])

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

  const loadWaitlist = useCallback(async () => {
    try {
      const res = await getMyWaitlistApi()
      setWaitlistEntries(res.data?.data ?? [])
    } catch {
      setWaitlistEntries([])
    }
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => { loadWaitlist() }, [loadWaitlist])

  const handleCancelClick = async (booking) => {
    if (!window.confirm(`Cancel this ${TYPE_LABELS[booking.bookingType] ?? 'booking'}?`)) return

    setCancellingId(booking._id)
    try {
      await cancelBookingApi(booking._id, { reason: 'Cancelled by member' })
      toast.success('Booking cancelled')
      load()
    } catch (err) {
      const msg = err.response?.data?.message

      try {
        const parsed = JSON.parse(msg)
        if (parsed.code === 'WITHIN_CUTOFF') {
          setCancelTarget(booking)
          setCutoffInfo(parsed)
          return
        }
      } catch { /* not structured */ }

      toast.error(msg ?? 'Could not cancel booking')
    } finally {
      setCancellingId(null)
    }
  }

  const handleConfirmOffer = async (entryId) => {
    try {
      await confirmWaitlistOfferApi(entryId, 'cash')
      toast.success('Slot confirmed! Pay at venue.')
      load()
      loadWaitlist()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Could not confirm')
    }
  }

  const handleDeclineOffer = async (entryId) => {
    try {
      await declineWaitlistOfferApi(entryId)
      toast('Offer declined — passed to next person')
      loadWaitlist()
    } catch {
      toast.error('Could not decline')
    }
  }

  const closeCutoffModal = () => {
    setCutoffInfo(null)
    setCancelTarget(null)
  }

  const pendingCount = bookings.filter((b) =>
    ['tentative', 'pending', 'pending_cash', 'pending_bank_verification'].includes(b.status)
  ).length

  const tentativeBookings = bookings.filter((b) =>
    b.status === 'tentative' &&
    (!b.tentativeExpiresAt || new Date(b.tentativeExpiresAt) > new Date())
  )

  const activeOffers   = waitlistEntries.filter((w) => w.status === 'offered')
  const waitingEntries = waitlistEntries.filter((w) => w.status === 'waiting')

  return (
    <DashboardShell>
      <div className="bk-root">
        <div className="bk-page">

          <div className="bk-header">
            <div className="bk-header-left">
              <span className="bk-eyebrow">My Account</span>
              <h1 className="bk-title">My Bookings</h1>
              {!loading && (
                <p className="bk-subtitle">
                  {bookings.length} booking{bookings.length !== 1 ? 's' : ''}
                  {pendingCount > 0 && ` · ${pendingCount} need attention`}
                </p>
              )}
            </div>
            <Link to="/member/book" className="bk-btn bk-btn-primary">
              <PlusIcon />
              New Booking
            </Link>
          </div>

          {activeOffers.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {activeOffers.map((offer) => (
                <div
                  key={offer._id}
                  style={{
                    background  : '#dcfce7',
                    border      : '2px solid #16a34a',
                    borderRadius: 12,
                    padding     : 16,
                    display     : 'flex',
                    alignItems  : 'center',
                    gap         : 12,
                    flexWrap    : 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: '#15803d' }}>
                      🎉 Your Waitlisted Slot Is Available!
                    </div>
                    <div style={{ fontSize: 13, color: '#166534', marginTop: 4 }}>
                      {offer.facilityId?.name} · {fmtDate(offer.date)} · {offer.startTime}
                    </div>
                    {offer.offerExpiresAt && (
                      <div style={{ fontSize: 12, color: '#15803d', marginTop: 4, fontWeight: 600 }}>
                        Confirm before: {new Date(offer.offerExpiresAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => handleDeclineOffer(offer._id)}
                      style={{
                        padding: '10px 16px', background: '#fff', color: '#525252',
                        border: '1.5px solid #d4d4d4', borderRadius: 8,
                        fontSize: 13, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      Pass
                    </button>
                    <button
                      onClick={() => handleConfirmOffer(offer._id)}
                      style={{
                        padding: '10px 20px', background: '#16a34a', color: '#fff',
                        border: 'none', borderRadius: 8,
                        fontSize: 13, fontWeight: 700, cursor: 'pointer',
                      }}
                    >
                      Confirm Slot
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {waitingEntries.length > 0 && (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
    {waitingEntries.map((w) => {
      const hasPosition  = w.position != null && w.position > 0
      const isFirst      = hasPosition && w.position === 1

      return (
        <div
          key={w._id}
          style={{
            background  : isFirst ? '#fefce8' : '#fafafa',
            border      : isFirst ? '1px solid #fde047' : '1px solid #e5e5e5',
            borderRadius: 10,
            padding     : 12,
            display     : 'flex',
            alignItems  : 'center',
            gap         : 12,
            fontSize    : 13,
          }}
        >
          <div style={{
            width        : 40,
            height       : 40,
            borderRadius : 10,
            background   : isFirst ? '#facc15' : '#0a0a0a',
            color        : '#fff',
            display      : 'flex',
            flexDirection: 'column',
            alignItems   : 'center',
            justifyContent: 'center',
            flexShrink   : 0,
            fontSize     : 10,
            fontWeight   : 700,
            lineHeight   : 1,
          }}>
            {hasPosition
              ? <>
                  <span style={{ fontSize: 15, fontWeight: 800 }}>#{w.position}</span>
                  <span style={{ fontSize: 8, opacity: 0.85, marginTop: 2 }}>OF {w.totalInQueue}</span>
                </>
              : '⏳'
            }
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, color: '#0a0a0a', marginBottom: 2 }}>
              {w.facilityId?.name ?? 'Facility'}
              {w.facilityId?.sport && (
                <span style={{ color: '#737373', fontWeight: 500, marginLeft: 6 }}>
                  · {w.facilityId.sport}
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, color: '#525252' }}>
              {fmtDate(w.date)} · {w.startTime}
            </div>
            {hasPosition && (
              <div style={{
                fontSize: 11,
                color: isFirst ? '#a16207' : '#737373',
                marginTop: 4,
                fontWeight: isFirst ? 600 : 500,
              }}>
                {isFirst
                  ? '🎯 Next in line — you\'ll be offered the slot if it opens'
                  : `${w.position - 1} ${w.position - 1 === 1 ? 'person' : 'people'} ahead of you`
                }
              </div>
            )}
          </div>
        </div>
      )
    })}
  </div>
)}

          {tentativeBookings.length > 0 && filter === 'all' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {tentativeBookings.map((b) => (
                <TentativeBookingBanner
                  key={b._id}
                  booking={b}
                  onConfirmed={load}
                />
              ))}
            </div>
          )}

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
                      const Icon      = getFacilityIcon(b.facilityId?.type)
                      const meta      = STATUS_META[b.status] ?? { label: b.status, cls: '' }
                      const recur     = isRecurring(b)
                      const canCancel = CANCELLABLE_STATUSES.includes(b.status)

                      return (
                        <tr
                          key={b._id}
                          style={{ animationDelay: `${Math.min(i * 25, 250)}ms` }}
                        >
                          <td>
  <div className="bk-facility-cell">
    <div className="bk-facility-icon">
      <Icon />
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div className="bk-facility-name">
        {b.facilityId?.name ?? 'N/A'}
      </div>
      {(b.facilityId?.sport || b.sideLabel) && (
        <div style={{
          fontSize  : 11,
          color     : 'var(--bk-text-3)',
          fontWeight: 500,
        }}>
          {[b.facilityId?.sport, b.sideLabel].filter(Boolean).join(' · ')}
        </div>
      )}
    </div>
  </div>
</td>

                          <td>
                            <span className={`bk-type-pill${recur ? ' recurring' : ''}`}>
                              {recur && <RepeatIcon />}
                              {TYPE_LABELS[b.bookingType] ?? b.bookingType}
                            </span>
                          </td>

                          <td style={{ fontSize: 12, color: 'var(--bk-text-3)', fontVariantNumeric: 'tabular-nums' }}>
                            {fmtDate(b.date)}
                          </td>

                          <td style={{ fontSize: 12, color: 'var(--bk-text-3)' }}>
                            {fmtTime(b)}
                          </td>

                          <td>
                            <span className="bk-amount">
                              Rs {(b.totalAmount ?? b.amountPaid ?? 0).toLocaleString()}
                            </span>
                          </td>

                          <td>
                            <span className={`bk-status ${meta.cls}`}>
                              {meta.label}
                            </span>
                          </td>

                          <td>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center', justifyContent: 'flex-end' }}>
                              {canCancel && (
                                <button
                                  onClick={() => handleCancelClick(b)}
                                  disabled={cancellingId === b._id}
                                  style={{
                                    padding     : '6px 10px',
                                    background  : 'transparent',
                                    color       : '#dc2626',
                                    border      : '1px solid #fca5a5',
                                    borderRadius: 6,
                                    fontSize    : 12,
                                    fontWeight  : 600,
                                    cursor      : cancellingId === b._id ? 'not-allowed' : 'pointer',
                                    opacity     : cancellingId === b._id ? 0.5 : 1,
                                    whiteSpace  : 'nowrap',
                                  }}
                                >
                                  {cancellingId === b._id ? '…' : 'Cancel'}
                                </button>
                              )}

                              <Link
                                to={`/member/bookings/${b._id}`}
                                className="bk-view-link"
                              >
                                View
                                <ArrowRightIcon />
                              </Link>
                            </div>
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

      {cutoffInfo && cancelTarget && (
        <CancellationCutoffModal
          booking={cancelTarget}
          cutoffInfo={cutoffInfo}
          onClose={closeCutoffModal}
          onEmergencyCancelled={load}
        />
      )}
    </DashboardShell>
  )
}

export default MyBookings