// client/src/features/center/components/landing/FAQsEditor.jsx

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  LeTextField, LeTextArea, LeToggle, LeRepeater, LeSaveBar,
} from './LandingFormControls'
import { updateLandingSectionApi } from '../../services/landingPage.api'

const DEFAULT_FAQS = {
  enabled: false,
  items  : [],
}

const FAQ_TEMPLATE = { question: '', answer: '' }

const FAQsEditor = ({ initialData, onSaved }) => {
  const [data,     setData]    = useState(initialData ?? DEFAULT_FAQS)
  const [isSaving, setSaving]  = useState(false)
  const [isDirty,  setDirty]   = useState(false)

  useEffect(() => {
    setData(initialData ?? DEFAULT_FAQS)
    setDirty(false)
  }, [initialData])

  const update = (patch) => {
    setData((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await updateLandingSectionApi('faqs', data)
      toast.success('FAQs saved')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setData(initialData ?? DEFAULT_FAQS)
    setDirty(false)
  }

  const renderItem = (item, onChange) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <LeTextField
        label="Question"
        value={item.question}
        onChange={(v) => onChange({ ...item, question: v })}
        placeholder="What is your cancellation policy?"
        maxLength={200}
      />
      <LeTextArea
        label="Answer"
        value={item.answer}
        onChange={(v) => onChange({ ...item, answer: v })}
        placeholder="Provide a clear, concise answer..."
        rows={3}
        maxLength={500}
      />
    </div>
  )
  renderItem.template = FAQ_TEMPLATE

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">Frequently Asked Questions</h3>
        <p className="le-section-intro">
          Answer common questions before visitors even ask.
        </p>
      </div>

      <LeToggle
        label="Show FAQs section on landing page"
        checked={data.enabled}
        onChange={(v) => update({ enabled: v })}
      />

      <LeRepeater
        label="FAQs"
        items={data.items}
        onChange={(items) => update({ items })}
        addLabel="Add Question"
        emptyText="Add common questions and their answers"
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

export default FAQsEditor