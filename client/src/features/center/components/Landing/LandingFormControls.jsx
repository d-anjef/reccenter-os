// client/src/features/center/components/landing/LandingFormControls.jsx
// Reusable form controls for all landing editor sub-tabs

import { useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { uploadLandingImageApi } from '../../services/landingPage.api'

// ─── Text Field ──────────────────────────────────────────────────────────────
export const LeTextField = ({ label, value, onChange, placeholder, hint, type = 'text', maxLength }) => (
  <div className="le-field">
    {label && <label className="le-label">{label}</label>}
    <input
      type={type}
      className="le-input"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
    />
    {hint && <span className="le-hint">{hint}</span>}
  </div>
)

// ─── Text Area ───────────────────────────────────────────────────────────────
export const LeTextArea = ({ label, value, onChange, placeholder, hint, rows = 4, maxLength }) => (
  <div className="le-field">
    {label && <label className="le-label">{label}</label>}
    <textarea
      className="le-textarea"
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      maxLength={maxLength}
    />
    {hint && <span className="le-hint">{hint}</span>}
  </div>
)

// ─── Toggle Switch ───────────────────────────────────────────────────────────
export const LeToggle = ({ label, checked, onChange, hint }) => (
  <label className="le-toggle">
    <div className="le-toggle-body">
      <span className="le-toggle-label">{label}</span>
      {hint && <span className="le-toggle-hint">{hint}</span>}
    </div>
    <span className={'le-toggle-switch' + (checked ? ' is-on' : '')}>
      <input
        type="checkbox"
        checked={!!checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="le-toggle-thumb" />
    </span>
  </label>
)

// ─── Image Uploader ──────────────────────────────────────────────────────────
export const LeImageUpload = ({ label, folder, value, onChange, hint, aspect = '16/9' }) => {
  const inputRef                  = useRef(null)
  const [isUploading, setUploading] = useState(false)

  const handleSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }

    try {
      setUploading(true)
      const response = await uploadLandingImageApi(folder, file)
      const url      = response.data?.data?.url
      onChange(url)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div className="le-field">
      {label && <label className="le-label">{label}</label>}

      <div className="le-uploader" style={{ aspectRatio: aspect }}>
        {value ? (
          <>
            <img src={value} alt={label} className="le-uploader-preview" />
            <div className="le-uploader-overlay">
              <button
                type="button"
                className="le-btn le-btn-secondary le-btn-sm"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? 'Uploading...' : 'Replace'}
              </button>
              <button
                type="button"
                className="le-btn le-btn-danger le-btn-sm"
                onClick={() => onChange(null)}
                disabled={isUploading}
              >
                Remove
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            className="le-uploader-empty"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
          >
            <span className="le-uploader-icon">+</span>
            <span>{isUploading ? 'Uploading...' : 'Click to upload image'}</span>
            <span className="le-uploader-meta">JPG, PNG, WebP — Max 5MB</span>
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleSelect}
          style={{ display: 'none' }}
        />
      </div>

      {hint && <span className="le-hint">{hint}</span>}
    </div>
  )
}

// ─── Repeatable List (for stats, faqs, testimonials, etc.) ───────────────────
export const LeRepeater = ({ label, items, onChange, renderItem, addLabel = 'Add Item', emptyText, maxItems }) => {

  const addItem = (template) => {
    if (maxItems && items.length >= maxItems) {
      toast.error(`Maximum ${maxItems} items allowed`)
      return
    }
    onChange([...(items ?? []), template])
  }

  const updateItem = (index, newValue) => {
    const next = [...items]
    next[index] = newValue
    onChange(next)
  }

  const removeItem = (index) => {
    onChange(items.filter((_, i) => i !== index))
  }

  const moveItem = (index, direction) => {
    const next = [...items]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <div className="le-repeater">
      {label && <label className="le-label">{label}</label>}

      {(items ?? []).length === 0 ? (
        <div className="le-repeater-empty">
          {emptyText ?? 'No items yet. Click "Add" to get started.'}
        </div>
      ) : (
        <div className="le-repeater-list">
          {items.map((item, index) => (
            <div key={index} className="le-repeater-item">
              <div className="le-repeater-item-body">
                {renderItem(item, (newValue) => updateItem(index, newValue), index)}
              </div>
              <div className="le-repeater-controls">
                <button
                  type="button"
                  className="le-icon-btn"
                  onClick={() => moveItem(index, -1)}
                  disabled={index === 0}
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="le-icon-btn"
                  onClick={() => moveItem(index, 1)}
                  disabled={index === items.length - 1}
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="le-icon-btn le-icon-btn-danger"
                  onClick={() => removeItem(index)}
                  title="Remove"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        className="le-btn le-btn-secondary le-btn-sm le-repeater-add"
        onClick={() => addItem(renderItem.template ?? {})}
      >
        + {addLabel}
      </button>
    </div>
  )
}

// ─── Save Bar (sticky footer for sub-tabs) ───────────────────────────────────
export const LeSaveBar = ({ onSave, onCancel, isDirty, isSaving }) => {
  if (!isDirty) return null

  return (
    <div className="le-savebar">
      <span className="le-savebar-text">You have unsaved changes</span>
      <div className="le-savebar-actions">
        <button
          type="button"
          className="le-btn le-btn-ghost"
          onClick={onCancel}
          disabled={isSaving}
        >
          Discard
        </button>
        <button
          type="button"
          className="le-btn le-btn-primary"
          onClick={onSave}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}