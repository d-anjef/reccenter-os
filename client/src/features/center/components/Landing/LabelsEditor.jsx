// client/src/features/center/components/landing/LabelsEditor.jsx

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { LeTextField, LeTextArea, LeSaveBar } from './LandingFormControls'
import { updateLandingSectionApi } from '../../services/landingPage.api'

const SECTIONS = [
  { key: 'facilities', name: 'Facilities Section' },
  { key: 'plans',      name: 'Plans Section'      },
  { key: 'about',      name: 'About Section'      },
  { key: 'gallery',    name: 'Gallery Section'    },
  { key: 'testimonials', name: 'Testimonials Section' },
  { key: 'faqs',       name: 'FAQs Section'       },
  { key: 'contact',    name: 'Contact Section'    },
]

const LabelsEditor = ({ initialData, onSaved }) => {
  const [data,     setData]    = useState(initialData ?? {})
  const [isSaving, setSaving]  = useState(false)
  const [isDirty,  setDirty]   = useState(false)

  useEffect(() => {
    setData(initialData ?? {})
    setDirty(false)
  }, [initialData])

  const update = (key, value) => {
    setData((prev) => ({ ...prev, [key]: value }))
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await updateLandingSectionApi('sectionLabels', data)
      toast.success('Labels updated')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setData(initialData ?? {})
    setDirty(false)
  }

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">Section Labels</h3>
        <p className="le-section-intro">
          Customize the headings and intro text shown above each section.
        </p>
      </div>

      {SECTIONS.map((section) => (
        <div key={section.key} style={{ padding: 16, background: 'var(--color-input-bg, #0f172a)', borderRadius: 8 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text)', marginBottom: 12 }}>
            {section.name}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <LeTextField
              label="Eyebrow"
              value={data[`${section.key}Eyebrow`]}
              onChange={(v) => update(`${section.key}Eyebrow`, v)}
              placeholder="Small text above heading"
              maxLength={40}
            />
            <LeTextField
              label="Heading"
              value={data[`${section.key}Heading`]}
              onChange={(v) => update(`${section.key}Heading`, v)}
              placeholder="Main section heading"
              maxLength={80}
            />
            <LeTextArea
              label="Intro"
              value={data[`${section.key}Intro`]}
              onChange={(v) => update(`${section.key}Intro`, v)}
              placeholder="Paragraph below heading (optional)"
              rows={2}
              maxLength={200}
            />
          </div>
        </div>
      ))}

      <LeSaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={save}
        onCancel={cancel}
      />

    </div>
  )
}

export default LabelsEditor