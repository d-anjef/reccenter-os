import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import axiosInstance from '../../../services/axiosInstance'
import { createEventApi, updateEventApi, uploadEventPosterApi } from '../services/event.api'
import { showApiError } from '../../../utils/showApiError'

const FACILITY_ICONS = {
  futsal: '⚽', swimming: '🏊', gym: '💪', cardio: '🏃', zumba: '💃',
}

const EventFormModal = ({ event, onClose, onSuccess }) => {
  const isEditing = !!event

  const [facilities, setFacilities] = useState([])
  const [formData, setFormData] = useState({
    facilityId: event?.facilityId?._id || event?.facilityId || '',
    name: event?.name || '',
    description: event?.description || '',
    posterImage: event?.posterImage || '',
    startDate: event?.startDate || new Date().toISOString().split('T')[0],
    endDate: event?.endDate || new Date().toISOString().split('T')[0],
    blockType: event?.blockType || 'full_day',
    startTime: event?.startTime || '09:00',
    endTime: event?.endTime || '18:00',
    organizer: event?.organizer || '',
    contactPhone: event?.contactPhone || '',
    contactEmail: event?.contactEmail || '',
    registrationFee: event?.registrationFee || 0,
    maxParticipants: event?.maxParticipants || '',
    registrationLink: event?.registrationLink || '',
  })
  const [posterFile, setPosterFile] = useState(null)
  const [posterPreview, setPosterPreview] = useState(event?.posterImage || null)
  const [saving, setSaving] = useState(false)
  const [uploadingPoster, setUploadingPoster] = useState(false)

  useEffect(() => {
    axiosInstance.get('/facilities')
      .then((res) => {
        const data = res.data?.data
        const list = Array.isArray(data) ? data : data?.facilities || []
        setFacilities(list)
        if (!formData.facilityId && list.length > 0) {
          setFormData((f) => ({ ...f, facilityId: list[0]._id }))
        }
      })
      .catch(() => {})
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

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

  if (!formData.facilityId) {
    toast.error('Please select a facility')
    return
  }

  setSaving(true)
  try {
    let posterUrl = formData.posterImage

    // Upload poster if new file selected
    if (posterFile) {
      setUploadingPoster(true)
      const fd = new FormData()
      fd.append('poster', posterFile)
      const uploadRes = await uploadEventPosterApi(fd)
      posterUrl = uploadRes.data?.data?.url
      setUploadingPoster(false)
    }

    // ⭐ Build payload — only include optional fields when they have a value
    const payload = {
      facilityId: formData.facilityId,
      name: formData.name.trim(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      blockType: formData.blockType,
      registrationFee: Number(formData.registrationFee) || 0,
    }

    // Only add fields if non-empty
    if (formData.description?.trim()) payload.description = formData.description.trim()
    if (posterUrl) payload.posterImage = posterUrl
    if (formData.organizer?.trim()) payload.organizer = formData.organizer.trim()
    if (formData.contactPhone?.trim()) payload.contactPhone = formData.contactPhone.trim()
    if (formData.contactEmail?.trim()) payload.contactEmail = formData.contactEmail.trim()
    if (formData.registrationLink?.trim()) payload.registrationLink = formData.registrationLink.trim()
    if (formData.maxParticipants && Number(formData.maxParticipants) > 0) {
      payload.maxParticipants = Number(formData.maxParticipants)
    }

    // Time range only when blockType is time_range
    if (formData.blockType === 'time_range') {
      payload.startTime = formData.startTime
      payload.endTime = formData.endTime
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
    setUploadingPoster(false)
  }
}

  const minDate = new Date().toISOString().split('T')[0]

  return (
    <div className="ev-modal-overlay" onClick={onClose}>
      <div className="ev-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ev-modal-head">
          <h2>{isEditing ? 'Edit Event' : 'Create New Event'}</h2>
          <button className="ev-modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ev-modal-body">

            {/* Facility selector */}
            <div className="ev-field">
              <label>Facility *</label>
              <div className="ev-facility-grid">
                {facilities.map((f) => (
                  <button
                    key={f._id}
                    type="button"
                    className={`ev-facility-pick ${formData.facilityId === f._id ? 'is-active' : ''}`}
                    onClick={() => setFormData({ ...formData, facilityId: f._id })}
                  >
                    <span className="ev-facility-pick-icon">{FACILITY_ICONS[f.type] || '🏟️'}</span>
                    <span className="ev-facility-pick-name">{f.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div className="ev-field">
              <label>Event Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Summer Futsal Tournament 2026"
                maxLength={120}
                required
              />
            </div>

            {/* Description */}
            <div className="ev-field">
              <label>Description</label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleChange}
                placeholder="Brief description of the event..."
                maxLength={1000}
              />
            </div>

            {/* Poster */}
            <div className="ev-field">
              <label>Poster Image (optional)</label>
              <label className="ev-poster-upload">
                {posterPreview ? (
                  <>
                    <img src={posterPreview} alt="Poster" className="ev-poster-preview" />
                    <span className="ev-poster-change">Click to change</span>
                  </>
                ) : (
                  <>
                    <div className="ev-poster-icon">🖼️</div>
                    <strong>Upload poster</strong>
                    <span>JPEG, PNG, WebP · max 5MB</span>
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

            {/* Dates */}
            <div className="ev-grid-2">
              <div className="ev-field">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  min={minDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="ev-field">
                <label>End Date *</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  min={formData.startDate || minDate}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {/* Block type */}
            <div className="ev-field">
              <label>How to block the facility?</label>
              <div className="ev-block-types">
                <button
                  type="button"
                  className={`ev-block-type ${formData.blockType === 'full_day' ? 'is-active' : ''}`}
                  onClick={() => setFormData({ ...formData, blockType: 'full_day' })}
                >
                  <strong>📅 Full Day(s)</strong>
                  <span>Block all hours on the selected dates</span>
                </button>
                <button
                  type="button"
                  className={`ev-block-type ${formData.blockType === 'time_range' ? 'is-active' : ''}`}
                  onClick={() => setFormData({ ...formData, blockType: 'time_range' })}
                >
                  <strong>⏰ Specific Hours</strong>
                  <span>Block only certain hours each day</span>
                </button>
              </div>
            </div>

            {/* Time range fields */}
            {formData.blockType === 'time_range' && (
              <div className="ev-grid-2">
                <div className="ev-field">
                  <label>Start Time *</label>
                  <input
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="ev-field">
                  <label>End Time *</label>
                  <input
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            <hr className="ev-divider" />

            <h3 className="ev-section-title">Event Details (Optional)</h3>

            <div className="ev-grid-2">
              <div className="ev-field">
                <label>Organizer Name</label>
                <input
                  type="text"
                  name="organizer"
                  value={formData.organizer}
                  onChange={handleChange}
                  placeholder="e.g. Kathmandu Sports Club"
                />
              </div>
              <div className="ev-field">
                <label>Contact Phone</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  placeholder="977 98XXXXXXXX"
                />
              </div>
            </div>

            <div className="ev-grid-2">
              <div className="ev-field">
                <label>Registration Fee (Rs)</label>
                <input
                  type="number"
                  name="registrationFee"
                  value={formData.registrationFee}
                  onChange={handleChange}
                  min={0}
                />
              </div>
              <div className="ev-field">
                <label>Max Participants</label>
                <input
                  type="number"
                  name="maxParticipants"
                  value={formData.maxParticipants}
                  onChange={handleChange}
                  min={1}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="ev-field">
              <label>Registration Link</label>
              <input
                type="url"
                name="registrationLink"
                value={formData.registrationLink}
                onChange={handleChange}
                placeholder="https://forms.google.com/..."
              />
            </div>

          </div>

          <div className="ev-modal-foot">
            <button type="button" className="ev-btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="ev-btn-primary" disabled={saving}>
              {uploadingPoster ? 'Uploading poster…' : saving ? 'Saving…' : (isEditing ? 'Update Event' : 'Create Event')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EventFormModal