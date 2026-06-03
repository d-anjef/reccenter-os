// client/src/features/center/components/landing/TestimonialsEditor.jsx

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  LeTextField, LeTextArea, LeToggle, LeImageUpload, LeRepeater, LeSaveBar,
} from './LandingFormControls'
import { updateLandingSectionApi } from '../../services/landingPage.api'

const DEFAULT_TESTIMONIALS = {
  enabled: false,
  items  : [],
}

const TESTIMONIAL_TEMPLATE = {
  name  : '',
  role  : '',
  quote : '',
  photo : null,
  rating: 5,
}

const TestimonialsEditor = ({ initialData, onSaved }) => {
  const [data,     setData]    = useState(initialData ?? DEFAULT_TESTIMONIALS)
  const [isSaving, setSaving]  = useState(false)
  const [isDirty,  setDirty]   = useState(false)

  useEffect(() => {
    setData(initialData ?? DEFAULT_TESTIMONIALS)
    setDirty(false)
  }, [initialData])

  const update = (patch) => {
    setData((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await updateLandingSectionApi('testimonials', data)
      toast.success('Testimonials saved')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setData(initialData ?? DEFAULT_TESTIMONIALS)
    setDirty(false)
  }

  const renderItem = (item, onChange) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div className="le-row">
        <LeTextField
          label="Name"
          value={item.name}
          onChange={(v) => onChange({ ...item, name: v })}
          placeholder="Ramesh Shrestha"
        />
        <LeTextField
          label="Role / Title"
          value={item.role}
          onChange={(v) => onChange({ ...item, role: v })}
          placeholder="Captain, Local FC"
        />
      </div>
      <LeTextArea
        label="Quote"
        value={item.quote}
        onChange={(v) => onChange({ ...item, quote: v })}
        placeholder="What did they say about you?"
        rows={3}
        maxLength={300}
      />
      <div className="le-row">
        <div className="le-field">
          <label className="le-label">Rating (1-5)</label>
          <select
            className="le-input"
            value={item.rating ?? 5}
            onChange={(e) => onChange({ ...item, rating: Number(e.target.value) })}
          >
            <option value={5}>5 stars</option>
            <option value={4}>4 stars</option>
            <option value={3}>3 stars</option>
            <option value={2}>2 stars</option>
            <option value={1}>1 star</option>
          </select>
        </div>
        <LeImageUpload
          label="Photo (optional)"
          folder="testimonial"
          value={item.photo}
          onChange={(url) => onChange({ ...item, photo: url })}
          aspect="1"
        />
      </div>
    </div>
  )
  renderItem.template = TESTIMONIAL_TEMPLATE

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">Testimonials</h3>
        <p className="le-section-intro">
          Build trust with real quotes from your members.
        </p>
      </div>

      <LeToggle
        label="Show Testimonials section on landing page"
        checked={data.enabled}
        onChange={(v) => update({ enabled: v })}
      />

      <LeRepeater
        label="Testimonials"
        items={data.items}
        onChange={(items) => update({ items })}
        addLabel="Add Testimonial"
        emptyText="Add member testimonials to display below"
        renderItem={renderItem}
      />

      <LeSaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={save}
        onCancel={cancel}
      />

    </div>
  )
}

export default TestimonialsEditor