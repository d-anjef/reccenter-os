import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  getMemberByIdApi,
  qrCheckInApi,
  manualCheckInApi,
  getFacilitiesApi,
} from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'

const FACILITY_ICONS = {
  futsal: '⚽', swimming: '🏊', gym: '💪', cardio: '🏃', zumba: '💃',
}

/**
 * CheckInModal — used for both QR scan and manual search.
 *
 * Props:
 *   mode: 'qr' | 'manual'           — which check-in API to call
 *   qrPayload: string                — for QR mode (JSON string)
 *   memberId: string                 — for both modes (to display member info)
 *   searchQuery: string              — for manual mode
 *   bookingId: string                — optional, links to specific booking
 *   suggestedFacilityId: string      — pre-select facility (from booking context)
 *   onClose: fn
 *   onSuccess: fn
 */
const CheckInModal = ({
  mode = 'qr',
  qrPayload,
  memberId,
  searchQuery,
  bookingId = null,
  suggestedFacilityId = null,
  onClose,
  onSuccess,
}) => {
  const [member, setMember] = useState(null)
  const [facilities, setFacilities] = useState([])
  const [selectedFacility, setSelectedFacility] = useState(suggestedFacilityId)
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState(null)

  // Load member + facilities in parallel
  useEffect(() => {
    const load = async () => {
      const promises = [getFacilitiesApi()]
      if (memberId) promises.push(getMemberByIdApi(memberId))

      const results = await Promise.allSettled(promises)

      // Facilities
      if (results[0].status === 'fulfilled') {
        const data = results[0].value.data?.data
        const list = Array.isArray(data) ? data : data?.facilities || data?.items || []
        setFacilities(list)

        // Auto-select if only one facility OR pre-suggested
        if (!suggestedFacilityId && list.length === 1) {
          setSelectedFacility(list[0]._id)
        }
      }

      // Member (manual mode might not have memberId pre-loaded)
      if (memberId && results[1]?.status === 'fulfilled') {
        setMember(results[1].value.data?.data)
      } else if (memberId && results[1]?.status === 'rejected') {
        setError(
          results[1].reason?.response?.data?.message || 'Could not load member'
        )
      }

      setLoading(false)
    }
    load()
  }, [memberId, suggestedFacilityId])

  const handleConfirm = async () => {
    if (!selectedFacility) {
      toast.error('Please select a facility')
      return
    }

    setConfirming(true)
    try {
      let response
      if (mode === 'qr') {
        response = await qrCheckInApi(qrPayload, selectedFacility, bookingId)
      } else {
        response = await manualCheckInApi(searchQuery, selectedFacility)
      }

      const result = response.data?.data
      const memberName = result?.memberId?.name || member?.name || 'Member'
      const facilityName = result?.facilityId?.name || 'facility'
      toast.success(`✓ ${memberName} checked in to ${facilityName}`)

      onSuccess?.(result)
      onClose()
    } catch (err) {
      showApiError(err, 'Check-in failed')
    } finally {
      setConfirming(false)
    }
  }

  const initials = member?.name
    ?.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?'

  return (
    <div className="st-modal-overlay" onClick={onClose}>
      <div className="st-modal" onClick={(e) => e.stopPropagation()}>
        <div className="st-modal-head">
          <h2>Check-in Member</h2>
          <button className="st-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="st-modal-body">
          {loading ? (
            <div className="st-modal-loading">
              <div className="st-spinner" />
              <p>Loading…</p>
            </div>
          ) : error ? (
            <div className="st-modal-error">
              <div className="st-modal-error-icon">⚠️</div>
              <strong>Cannot check in this member</strong>
              <p>{error}</p>
            </div>
          ) : (
            <>
              {/* Member card */}
              {member && (
                <div className="st-modal-member">
                  <div className="st-modal-avatar">{initials}</div>
                  <h3>{member.name}</h3>
                  <p className="st-modal-email">{member.email}</p>
                  <div className="st-modal-meta">
                    <span>{member.phone || 'No phone'}</span>
                    <span className="st-dot-sep">•</span>
                    <span className={`st-pill ${member.approvalStatus === 'approved' || member.status === 'approved' ? 'on' : 'off'}`}>
                      {member.approvalStatus || member.status || 'Active'}
                    </span>
                  </div>
                </div>
              )}

              {/* Facility picker */}
              <div className="st-checkin-facility-block">
                <label className="st-checkin-label">
                  Which facility are they entering?
                </label>
                {facilities.length === 0 ? (
                  <div className="st-modal-error">
                    <p>No facilities available</p>
                  </div>
                ) : (
                  <div className="st-checkin-facility-grid">
                    {facilities.map((f) => (
                      <button
                        key={f._id}
                        type="button"
                        className={`st-checkin-facility ${selectedFacility === f._id ? 'is-selected' : ''}`}
                        onClick={() => setSelectedFacility(f._id)}
                      >
                        <span className="st-checkin-facility-icon">
                          {FACILITY_ICONS[f.type] || '🏟️'}
                        </span>
                        <span className="st-checkin-facility-name">{f.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="st-modal-foot">
          <button className="st-btn st-btn-ghost" onClick={onClose} disabled={confirming}>
            Cancel
          </button>
          <button
            className="st-btn st-btn-success"
            onClick={handleConfirm}
            disabled={loading || !!error || confirming || !selectedFacility}
          >
            {confirming ? 'Checking in…' : '✓ Confirm Check-in'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckInModal