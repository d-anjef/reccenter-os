// client/src/features/center/components/landing/AboutEditor.jsx

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  LeTextField, LeTextArea, LeToggle, LeImageUpload, LeSaveBar,
} from './LandingFormControls'
import { updateLandingSectionApi } from '../../services/landingPage.api'

const DEFAULT_ABOUT = {
  enabled: false,
  heading: 'About Us',
  content: '',
  image  : null,
}

const AboutEditor = ({ initialData, onSaved }) => {
  const [data,     setData]    = useState(initialData ?? DEFAULT_ABOUT)
  const [isSaving, setSaving]  = useState(false)
  const [isDirty,  setDirty]   = useState(false)

  useEffect(() => {
    setData(initialData ?? DEFAULT_ABOUT)
    setDirty(false)
  }, [initialData])

  const update = (patch) => {
    setData((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await updateLandingSectionApi('about', data)
      toast.success('About section saved')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setData(initialData ?? DEFAULT_ABOUT)
    setDirty(false)
  }

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">About Section</h3>
        <p className="le-section-intro">
          Tell visitors your story. Tip: write in short paragraphs.
        </p>
      </div>

      <LeToggle
        label="Show About section on landing page"
        checked={data.enabled}
        onChange={(v) => update({ enabled: v })}
      />

      <LeTextField
        label="Heading"
        value={data.heading}
        onChange={(v) => update({ heading: v })}
        placeholder="About Us"
        maxLength={80}
      />

      <LeTextArea
        label="Content"
        value={data.content}
        onChange={(v) => update({ content: v })}
        placeholder="Write your story here. Use blank lines to separate paragraphs."
        hint="Paragraphs are auto-formatted from blank lines"
        rows={8}
      />

      <LeImageUpload
        label="About Image"
        folder="about"
        value={data.image}
        onChange={(url) => update({ image: url })}
        hint="Optional. Shown next to your story."
        aspect="4/5"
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

export default AboutEditor