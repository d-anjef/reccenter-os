// client/src/features/center/components/landing/SectionsEditor.jsx

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { LeToggle, LeSaveBar } from './LandingFormControls'
import {
  updateVisibilityApi,
  updateSectionOrderApi,
} from '../../services/landingPage.api'

const SECTION_META = [
  { id: 'facilities',   label: 'Facilities',   description: 'Grid of bookable spaces' },
  { id: 'plans',        label: 'Membership Plans', description: 'Pricing cards' },
  { id: 'about',        label: 'About',        description: 'Your story and image' },
  { id: 'gallery',      label: 'Gallery',      description: 'Photo grid' },
  { id: 'testimonials', label: 'Testimonials', description: 'Member quotes' },
  { id: 'faqs',         label: 'FAQs',         description: 'Common questions' },
  { id: 'contact',      label: 'Contact',      description: 'Address, hours, social' },
]

const ALL_ORDER_SECTIONS = ['hero', ...SECTION_META.map((s) => s.id)]

const SectionsEditor = ({ initialVisibility, initialOrder, onSaved }) => {
  const [visibility, setVisibility] = useState(initialVisibility ?? {})
  const [order,      setOrder]      = useState(initialOrder?.length ? initialOrder : ALL_ORDER_SECTIONS)
  const [isSaving,   setSaving]     = useState(false)
  const [isDirty,    setDirty]      = useState(false)

  useEffect(() => {
    setVisibility(initialVisibility ?? {})
    setOrder(initialOrder?.length ? initialOrder : ALL_ORDER_SECTIONS)
    setDirty(false)
  }, [initialVisibility, initialOrder])

  const toggle = (key, value) => {
    setVisibility((prev) => ({ ...prev, [key]: value }))
    setDirty(true)
  }

  const move = (index, direction) => {
    const next   = [...order]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    if (next[index] === 'hero' || next[target] === 'hero') return  // hero locked first
    ;[next[index], next[target]] = [next[target], next[index]]
    setOrder(next)
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await Promise.all([
        updateVisibilityApi(visibility),
        updateSectionOrderApi(order),
      ])
      toast.success('Sections updated')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setVisibility(initialVisibility ?? {})
    setOrder(initialOrder?.length ? initialOrder : ALL_ORDER_SECTIONS)
    setDirty(false)
  }

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">Sections</h3>
        <p className="le-section-intro">
          Show or hide sections, and control their order on the page.
        </p>
      </div>

      {/* Visibility */}
      <div>
        <label className="le-label" style={{ marginBottom: 10, display: 'block' }}>
          Visibility
        </label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {SECTION_META.map((section) => (
            <LeToggle
              key={section.id}
              label={section.label}
              hint={section.description}
              checked={visibility[section.id] ?? false}
              onChange={(v) => toggle(section.id, v)}
            />
          ))}
        </div>
      </div>

      {/* Order */}
      <div>
        <label className="le-label" style={{ marginBottom: 10, display: 'block' }}>
          Section Order
        </label>
        <p className="le-hint" style={{ marginBottom: 10 }}>
          Drag-friendly ordering coming soon. For now, use the arrows. Hero is always first.
        </p>
        <div className="le-repeater-list">
          {order.map((sectionId, index) => {
            const meta = SECTION_META.find((s) => s.id === sectionId) ?? { label: 'Hero', description: 'Always first' }
            const isHero = sectionId === 'hero'
            return (
              <div key={sectionId} className="le-repeater-item" style={{ opacity: isHero ? 0.6 : 1 }}>
                <div className="le-repeater-item-body">
                  <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>
                    {index + 1}. {meta.label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                    {meta.description}
                  </div>
                </div>
                <div className="le-repeater-controls">
                  <button
                    type="button"
                    className="le-icon-btn"
                    onClick={() => move(index, -1)}
                    disabled={isHero || index === 0 || order[index - 1] === 'hero'}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="le-icon-btn"
                    onClick={() => move(index, 1)}
                    disabled={isHero || index === order.length - 1}
                  >
                    ↓
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <LeSaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={save}
        onCancel={cancel}
      />

    </div>
  )
}

export default SectionsEditor