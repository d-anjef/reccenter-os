import { useState, useEffect } from 'react'
import toast                   from 'react-hot-toast'
import axiosInstance           from '../../../services/axiosInstance'
import {
  createEventApi,
  updateEventApi,
  uploadEventPosterApi,
} from '../services/event.api'
import { showApiError }        from '../../../utils/showApiError'
import {
  CloseIcon, UploadIcon, CalendarIcon, ClockIcon,
  getFacilityIcon, DefaultFacilityIcon,
} from './EventIcons'

// ─── Helpers ─────────────────────────────────────────────────────────────────

const today = () => new Date().toISOString().split('T')[0]

const SummaryRow = ({ label, value }) => (
  <div style={{
    display       : 'flex',
    alignItems    : 'center',
    justifyContent: 'space-between',
    padding       : '8px 0',
    borderBottom  : '1px solid var(--ev-border)',
    fontSize      : 13,
    gap           : 12,
  }}>
    <span style={{ color: 'var(--ev-text-4)', fontSize: 12 }}>{label}</span>
    <span style={{ fontWeight: 600, color: 'var(--ev-text-2)', textAlign: 'right' }}>{value}</span>
  </div>
)

// ─── Main Component ───────────────────────────────────────────────────────────

const EventFormModal = ({ event, onClose, onSuccess }) => {
  const isEditing = !!event

  const [facilities, setFacilities] = useState([])
  const [form, setForm] = useState({
    facilityId      : event?.facilityId?._id ?? event?.facilityId ?? '',
    name            : event?.name            ?? '',
    description     : event?.description     ?? '',
    posterImage     : event?.posterImage      ?? '',
    startDate       : event?.startDate        ?? today(),
    endDate         : event?.endDate          ?? today(),
    blockType       : event?.blockType        ?? 'full_day',
    startTime       : event?.startTime        ?? '09:00',
    endTime         : event?.endTime          ?? '18:00',
    organizer       : event?.organizer        ?? '',
    contactPhone    : event?.contactPhone     ?? '',
    contactEmail    : event?.contactEmail     ?? '',
    registrationFee : event?.registrationFee  ?? 0,
    maxParticipants : event?.maxParticipants  ?? '',
    registrationLink: event?.registrationLink ?? '',
  })

  const [posterFile,    setPosterFile]    = useState(null)
  const [posterPreview, setPosterPreview] = useState(event?.posterImage ?? null)
  const [saving,        setSaving]        = useState(false)
  const [uploading,     setUploading]     = useState(false)

  // Load facilities
  useEffect(() => {
    axiosInstance.get('/facilities')
      .then((res) => {
        const data = res.data?.data
        const list = Array.isArray(data) ? data : data?.facilities ?? []
        setFacilities(list)
        if (!form.facilityId && list.length > 0) {
          setForm((f) => ({ ...f, facilityId: list[0]._id }))
        }
      })
      .catch(() => {})
  }, [])

  // ESC to close
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }))

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }
    setPosterFile(file)
    const reader = new FileReader()
    reader.onload = (ev) => setPosterPreview(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.facilityId) return toast.error('Please select a facility')

    setSaving(true)
    try {
      let posterUrl = form.posterImage

      // Upload poster first if new file
      if (posterFile) {
        setUploading(true)
        const fd = new FormData()
        fd.append('poster', posterFile)
        const res = await uploadEventPosterApi(fd)
        posterUrl = res.data?.data?.url
        setUploading(false)
      }

      // Build payload
      const payload = {
        facilityId     : form.facilityId,
        name           : form.name.trim(),
        startDate      : form.startDate,
        endDate        : form.endDate,
        blockType      : form.blockType,
        registrationFee: Number(form.registrationFee) || 0,
      }

      if (form.description?.trim())     payload.description     = form.description.trim()
      if (posterUrl)                    payload.posterImage     = posterUrl
      if (form.organizer?.trim())       payload.organizer       = form.organizer.trim()
      if (form.contactPhone?.trim())    payload.contactPhone    = form.contactPhone.trim()
      if (form.contactEmail?.trim())    payload.contactEmail    = form.contactEmail.trim()
      if (form.registrationLink?.trim())payload.registrationLink= form.registrationLink.trim()
      if (Number(form.maxParticipants) > 0) {
        payload.maxParticipants = Number(form.maxParticipants)
      }
      if (form.blockType === 'time_range') {
        payload.startTime = form.startTime
        payload.endTime   = form.endTime
      }

      if (isEditing) {
        await updateEventApi(event._id, payload)
        toast.success('Event updated')
      } else {
        await createEventApi(payload)
        toast.success('Event created')
      }

      onSuccess?.()
      onClose()
    } catch (err) {
      showApiError(err, isEditing ? 'Update failed' : 'Create failed')
    } finally {
      setSaving(false)
      setUploading(false)
    }
  }

  const minDate = today()

  return (
    <div className="ev-modal-overlay" onClick={onClose}>
      <div
        className="ev-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle */}
        <div className="ev-modal-handle" />

        {/* ── Header ── */}
        <div className="ev-modal-head">
          <div className="ev-modal-head-title">
            <div className="ev-modal-title">
              {isEditing ? `Edit — ${event.name}` : 'Create Event'}
            </div>
            <div className="ev-modal-subtitle">
              {isEditing
                ? 'Update event details and schedule'
                : 'Block a facility for a tournament or special event'
              }
            </div>
          </div>
          <button
            className="ev-modal-close"
            onClick={onClose}
            type="button"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Body ── */}
        <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
          <div className="ev-modal-body">

            {/* ── Facility Picker ── */}
            <div className="ev-field">
              <label className="ev-label">Facility *</label>
              <div className="ev-facility-grid">
                {facilities.map((f) => {
                  const Icon = getFacilityIcon(f.type)
                  return (
                    <button
                      key={f._id}
                      type="button"
                      className={`ev-facility-pick${form.facilityId === f._id ? ' is-active' : ''}`}
                      onClick={() => set('facilityId', f._id)}
                    >
                      <div className="ev-facility-pick-icon">
                        <Icon />
                      </div>
                      <span className="ev-facility-pick-name">{f.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* ── Event Name ── */}
            <div className="ev-field">
              <label className="ev-label">
                Event Name *
                <span className="ev-label-hint">{form.name.length} / 120</span>
              </label>
              <input
                type="text"
                className="ev-input"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
                placeholder="e.g. Summer Futsal Tournament 2026"
                maxLength={120}
                required
                autoFocus
              />
            </div>

            {/* ── Description ── */}
            <div className="ev-field">
              <label className="ev-label">
                Description
                <span className="ev-label-hint">Optional</span>
              </label>
              <textarea
                className="ev-input ev-textarea"
                rows={3}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="Brief description of the event…"
                maxLength={1000}
              />
            </div>

            {/* ── Poster Upload ── */}
            <div className="ev-field">
              <label className="ev-label">
                Poster Image
                <span className="ev-label-hint">Optional</span>
              </label>
              <label className={`ev-poster-upload${posterPreview ? ' has-image' : ''}`}>
                {posterPreview ? (
                  <>
                    <img
                      src={posterPreview}
                      alt="Poster preview"
                      className="ev-poster-preview"
                    />
                    <span className="ev-poster-change">Click to change image</span>
                  </>
                ) : (
                  <>
                    <div className="ev-poster-icon"><UploadIcon /></div>
                    <div className="ev-poster-upload-title">Upload poster</div>
                    <div className="ev-poster-upload-hint">
                      JPEG, PNG, WebP · max 5MB
                    </div>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePosterChange}
                  hidden
                />
              </label>
            </div>

            {/* ── Dates ── */}
            <div className="ev-grid-2">
              <div className="ev-field">
                <label className="ev-label">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <CalendarIcon />
                    Start Date *
                  </span>
                </label>
                <input
                  type="date"
                  className="ev-input"
                  value={form.startDate}
                  min={minDate}
                  onChange={(e) => set('startDate', e.target.value)}
                  required
                />
              </div>
              <div className="ev-field">
                <label className="ev-label">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <CalendarIcon />
                    End Date *
                  </span>
                </label>
                <input
                  type="date"
                  className="ev-input"
                  value={form.endDate}
                  min={form.startDate || minDate}
                  onChange={(e) => set('endDate', e.target.value)}
                  required
                />
              </div>
            </div>

            {/* ── Block Type ── */}
            <div className="ev-field">
              <label className="ev-label">Facility Block Type</label>
              <div className="ev-block-types">
                <button
                  type="button"
                  className={`ev-block-type${form.blockType === 'full_day' ? ' is-active' : ''}`}
                  onClick={() => set('blockType', 'full_day')}
                >
                  <div className="ev-block-type-icon"><CalendarIcon /></div>
                  <strong>Full Day</strong>
                  <span>Block all hours on selected dates</span>
                </button>
                <button
                  type="button"
                  className={`ev-block-type${form.blockType === 'time_range' ? ' is-active' : ''}`}
                  onClick={() => set('blockType', 'time_range')}
                >
                  <div className="ev-block-type-icon"><ClockIcon /></div>
                  <strong>Specific Hours</strong>
                  <span>Block certain hours each day</span>
                </button>
              </div>
            </div>

            {/* ── Time Range ── */}
            {form.blockType === 'time_range' && (
              <div className="ev-grid-2">
                <div className="ev-field">
                  <label className="ev-label">
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <ClockIcon />
                      Start Time *
                    </span>
                  </label>
                  <input
                    type="time"
                    className="ev-input"
                    value={form.startTime}
                    onChange={(e) => set('startTime', e.target.value)}
                    required
                  />
                </div>
                <div className="ev-field">
                  <label className="ev-label">
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <ClockIcon />
                      End Time *
                    </span>
                  </label>
                  <input
                    type="time"
                    className="ev-input"
                    value={form.endTime}
                    onChange={(e) => set('endTime', e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {/* ── Section Divider ── */}
            <hr className="ev-divider" />
            <div className="ev-section-title">Event Details</div>

            {/* ── Organizer + Phone ── */}
            <div className="ev-grid-2">
              <div className="ev-field">
                <label className="ev-label">Organizer</label>
                <input
                  type="text"
                  className="ev-input"
                  value={form.organizer}
                  onChange={(e) => set('organizer', e.target.value)}
                  placeholder="Kathmandu Sports Club"
                />
              </div>
              <div className="ev-field">
                <label className="ev-label">Contact Phone</label>
                <input
                  type="tel"
                  className="ev-input"
                  value={form.contactPhone}
                  onChange={(e) => set('contactPhone', e.target.value)}
                  placeholder="+977 98XXXXXXXX"
                />
              </div>
            </div>

            {/* ── Fee + Participants ── */}
            <div className="ev-grid-2">
              <div className="ev-field">
                <label className="ev-label">
                  Registration Fee
                  <span className="ev-label-hint">Rs</span>
                </label>
                <input
                  type="number"
                  className="ev-input"
                  value={form.registrationFee}
                  onChange={(e) => set('registrationFee', e.target.value)}
                  min={0}
                  placeholder="0"
                />
              </div>
              <div className="ev-field">
                <label className="ev-label">
                  Max Participants
                  <span className="ev-label-hint">Optional</span>
                </label>
                <input
                  type="number"
                  className="ev-input"
                  value={form.maxParticipants}
                  onChange={(e) => set('maxParticipants', e.target.value)}
                  min={1}
                  placeholder="Unlimited"
                />
              </div>
            </div>

            {/* ── Registration Link ── */}
            <div className="ev-field">
              <label className="ev-label">
                Registration Link
                <span className="ev-label-hint">Optional</span>
              </label>
              <input
                type="url"
                className="ev-input"
                value={form.registrationLink}
                onChange={(e) => set('registrationLink', e.target.value)}
                placeholder="https://forms.google.com/…"
              />
            </div>

          </div>

          {/* ── Footer ── */}
          <div className="ev-modal-foot">
            <button
              type="button"
              className="ev-btn-ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ev-cta-btn"
              disabled={saving}
              style={{ height: 38, minWidth: 140 }}
            >
              {uploading
                ? 'Uploading poster…'
                : saving
                ? 'Saving…'
                : isEditing
                ? 'Update Event'
                : 'Create Event'
              }
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default EventFormModal