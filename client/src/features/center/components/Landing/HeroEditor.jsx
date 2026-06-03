// client/src/features/center/components/landing/HeroEditor.jsx

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  LeTextField, LeTextArea, LeToggle, LeImageUpload, LeRepeater, LeSaveBar,
} from './LandingFormControls'
import { updateLandingSectionApi } from '../../services/landingPage.api'

const DEFAULT_HERO = {
  headline       : 'Train. Play. Belong.',
  headlineAccent : 'Belong.',
  subtext        : '',
  primaryCta     : { label: 'Become a Member', link: '/auth/register' },
  secondaryCta   : { label: 'Explore Facilities', link: '/facilities' },
  backgroundImage: null,
  showStats      : true,
  stats          : [],
}

const HeroEditor = ({ initialData, onSaved }) => {
  const [data,      setData]      = useState(initialData ?? DEFAULT_HERO)
  const [isSaving,  setSaving]    = useState(false)
  const [isDirty,   setDirty]     = useState(false)

  useEffect(() => {
    setData(initialData ?? DEFAULT_HERO)
    setDirty(false)
  }, [initialData])

  const update = (patch) => {
    setData((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  const updateCta = (key, patch) => {
    setData((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }))
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await updateLandingSectionApi('hero', data)
      toast.success('Hero section saved')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setData(initialData ?? DEFAULT_HERO)
    setDirty(false)
  }

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">Hero Section</h3>
        <p className="le-section-intro">
          The first thing visitors see. Make it count.
        </p>
      </div>

      {/* Headline */}
      <div className="le-row">
        <LeTextField
          label="Main Headline"
          value={data.headline}
          onChange={(v) => update({ headline: v })}
          placeholder="Train. Play. Belong."
          hint="Keep it short and memorable"
          maxLength={80}
        />
        <LeTextField
          label="Highlighted Word"
          value={data.headlineAccent}
          onChange={(v) => update({ headlineAccent: v })}
          placeholder="Belong."
          hint="This word gets the brand color highlight"
          maxLength={30}
        />
      </div>

      {/* Subtext */}
      <LeTextArea
        label="Subtext"
        value={data.subtext}
        onChange={(v) => update({ subtext: v })}
        placeholder="A short paragraph describing your center..."
        hint="Aim for 1-2 sentences"
        rows={3}
        maxLength={300}
      />

      {/* Primary CTA */}
      <div>
        <label className="le-label" style={{ marginBottom: 10, display: 'block' }}>
          Primary Button (recommended action)
        </label>
        <div className="le-row">
          <LeTextField
            value={data.primaryCta?.label}
            onChange={(v) => updateCta('primaryCta', { label: v })}
            placeholder="Button label"
          />
          <LeTextField
            value={data.primaryCta?.link}
            onChange={(v) => updateCta('primaryCta', { link: v })}
            placeholder="/auth/register"
          />
        </div>
      </div>

      {/* Secondary CTA */}
      <div>
        <label className="le-label" style={{ marginBottom: 10, display: 'block' }}>
          Secondary Button
        </label>
        <div className="le-row">
          <LeTextField
            value={data.secondaryCta?.label}
            onChange={(v) => updateCta('secondaryCta', { label: v })}
            placeholder="Button label"
          />
          <LeTextField
            value={data.secondaryCta?.link}
            onChange={(v) => updateCta('secondaryCta', { link: v })}
            placeholder="/facilities"
          />
        </div>
      </div>

      {/* Background Image */}
      <LeImageUpload
        label="Hero Background Image"
        folder="hero"
        value={data.backgroundImage}
        onChange={(url) => update({ backgroundImage: url })}
        hint="Optional. Shown on the right side of the hero. Use a high-quality 16:9 image."
        aspect="16/9"
      />

      {/* Stats */}
      <LeToggle
        label="Show stats below hero"
        hint="Display 2-3 quick facts (e.g., 500+ members)"
        checked={data.showStats}
        onChange={(v) => update({ showStats: v })}
      />

      {data.showStats && (
        <LeRepeater
          label="Stats"
          items={data.stats}
          onChange={(items) => update({ stats: items })}
          addLabel="Add Stat"
          maxItems={4}
          emptyText="Add stats to highlight numbers (e.g., 500+ members, 7 days/week)"
          renderItem={(item, onChange, index) => (
            <div className="le-row">
              <LeTextField
                value={item.value}
                onChange={(v) => onChange({ ...item, value: v })}
                placeholder="500+"
              />
              <LeTextField
                value={item.label}
                onChange={(v) => onChange({ ...item, label: v })}
                placeholder="Active members"
              />
            </div>
          )}
        />
      )}

      <LeSaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={save}
        onCancel={cancel}
      />

    </div>
  )
}

export default HeroEditor