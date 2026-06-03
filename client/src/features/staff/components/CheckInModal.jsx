import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { getMemberByIdApi, checkInMemberApi } from '../services/staff.api'
import { showApiError } from '../../../utils/showApiError'

const CheckInModal = ({ memberId, bookingId = null, onClose, onSuccess }) => {
  const [member, setMember] = useState(null)
  const [loading, setLoading] = useState(true)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState(null)

 useEffect(() => {
  if (!memberId) return
  getMemberByIdApi(memberId)
    .then((res) => setMember(res.data?.data))
    .catch((err) => {
      const msg = err.response?.data?.message || 'Could not load member details'
      setError(msg)
    })
    .finally(() => setLoading(false))
}, [memberId])

  const handleConfirm = async () => {
    setConfirming(true)
    try {
      await checkInMemberApi(memberId, bookingId)
      toast.success(`✓ ${member?.name} checked in`)
      onSuccess?.()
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
              <p>Loading member…</p>
            </div>
          ) : error ? (
            <div className="st-modal-error">
              <div className="st-modal-error-icon">⚠️</div>
              <strong>Member not found</strong>
              <p>{error}</p>
            </div>
          ) : (
            <div className="st-modal-member">
              <div className="st-modal-avatar">{initials}</div>
              <h3>{member.name}</h3>
              <p className="st-modal-email">{member.email}</p>
              <div className="st-modal-meta">
                <span>{member.phone || 'No phone'}</span>
                <span className="st-dot-sep">•</span>
                <span className={`st-pill ${member.status === 'approved' ? 'on' : 'off'}`}>
                  {member.status || 'Active'}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="st-modal-foot">
          <button className="st-btn st-btn-ghost" onClick={onClose} disabled={confirming}>
            Cancel
          </button>
          <button
            className="st-btn st-btn-success"
            onClick={handleConfirm}
            disabled={loading || !!error || confirming}
          >
            {confirming ? 'Checking in…' : '✓ Confirm Check-in'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckInModal