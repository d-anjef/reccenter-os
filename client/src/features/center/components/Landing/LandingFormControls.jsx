// ═══════════════════════════════════════════════════════════════
// Landing Page Form Controls
// Shared UI primitives for all landing page editors
// ═══════════════════════════════════════════════════════════════

import { useRef, useState } from 'react'
import { uploadLandingImageApi } from '../../services/landingPage.api'
import toast from 'react-hot-toast'

// ─── Text Field ───────────────────────────────────────────────────────────────

export const LeTextField = ({
  label, value, onChange, placeholder,
  hint, maxLength, type = 'text',
}) => (
  <div className="le-field">
    {label && (
      <label className="le-label">
        {label}
        {maxLength && (
          <span className="le-label-hint">
            {(value ?? '').length} / {maxLength}
          </span>
        )}
      </label>
    )}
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

// ─── Text Area ────────────────────────────────────────────────────────────────

export const LeTextArea = ({
  label, value, onChange, placeholder,
  hint, rows = 4, maxLength,
}) => (
  <div className="le-field">
    {label && (
      <label className="le-label">
        {label}
        {maxLength && (
          <span className="le-label-hint">
            {(value ?? '').length} / {maxLength}
          </span>
        )}
      </label>
    )}
    <textarea
      className="le-input le-textarea"
      rows={rows}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      style={{ resize: 'vertical' }}
    />
    {hint && <span className="le-hint">{hint}</span>}
  </div>
)

// ─── Toggle ───────────────────────────────────────────────────────────────────

export const LeToggle = ({ label, hint, checked, onChange }) => (
  <div className="le-toggle-wrap">
    <div className="le-toggle-info">
      <div className="le-toggle-label">{label}</div>
      {hint && <div className="le-toggle-hint">{hint}</div>}
    </div>
    <div
      className={`le-switch${checked ? ' on' : ''}`}
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onChange(!checked)}
    />
  </div>
)

// ─── Image Upload ─────────────────────────────────────────────────────────────

export const LeImageUpload = ({
  label, folder, value, onChange,
  hint, aspect = '16/9',
}) => {
  const inputRef            = useRef(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return
    }

    setUploading(true)
    try {
      const res = await uploadLandingImageApi(folder, file)
      const url = res.data?.data?.url ?? res.data?.data
      if (url) {
        onChange(url)
        toast.success('Image uploaded')
      }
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

      <label
        className={`le-image-upload-zone${value ? ' has-image' : ''}`}
        style={{ cursor: uploading ? 'wait' : 'pointer' }}
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Preview"
              className="le-image-preview"
              style={{ aspectRatio: aspect }}
            />
            <div className="le-image-actions">
              <span className="le-btn le-btn-sm le-btn-secondary">
                Change image
              </span>
              <button
                type="button"
                className="le-btn le-btn-sm le-btn-danger"
                onClick={(e) => { e.preventDefault(); onChange(null) }}
              >
                Remove
              </button>
            </div>
          </>
        ) : (
          <div className="le-image-upload-placeholder">
            <div className="le-image-upload-icon">
              {uploading ? '⏳' : '📷'}
            </div>
            <div className="le-image-upload-text">
              {uploading ? 'Uploading…' : 'Click to upload'}
            </div>
            <div className="le-image-upload-hint">
              JPG, PNG, WebP · max 5MB
            </div>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
          disabled={uploading}
          style={{ display: 'none' }}
        />
      </label>

      {hint && <span className="le-hint">{hint}</span>}
    </div>
  )
}

// ─── Repeater ─────────────────────────────────────────────────────────────────

export const LeRepeater = ({
  label, items = [], onChange,
  addLabel = 'Add Item',
  emptyText = 'No items yet',
  maxItems,
  renderItem,
}) => {
  const template = renderItem.template ?? {}

  const addItem = () => {
    if (maxItems && items.length >= maxItems) {
      toast.error(`Maximum ${maxItems} items allowed`)
      return
    }
    onChange([...items, { ...template }])
  }

  const updateItem = (index, updated) => {
    const next = [...items]
    next[index] = updated
    onChange(next)
  }

  const removeItem = (index) => {
    onChange(items.filter((_, i) => i !== index))
  }

  const moveItem = (index, direction) => {
    const next   = [...items]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    onChange(next)
  }

  return (
    <div className="le-field">
      {label && <label className="le-label">{label}</label>}

      {items.length === 0 ? (
        <div className="le-repeater-empty">
          <p className="le-repeater-empty-text">{emptyText}</p>
        </div>
      ) : (
        <div className="le-repeater-list">
          {items.map((item, i) => (
            <div key={i} className="le-repeater-item">
              <div className="le-repeater-item-body">
                {renderItem(item, (updated) => updateItem(i, updated), i)}
              </div>
              <div className="le-repeater-controls">
                <button
                  type="button"
                  className="le-icon-btn"
                  onClick={() => moveItem(i, -1)}
                  disabled={i === 0}
                  title="Move up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="le-icon-btn"
                  onClick={() => moveItem(i, 1)}
                  disabled={i === items.length - 1}
                  title="Move down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="le-icon-btn"
                  onClick={() => removeItem(i)}
                  title="Remove"
                  style={{ color: 'var(--le-red)', borderColor: 'var(--le-red-border)' }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        className="le-add-btn"
        onClick={addItem}
        disabled={!!(maxItems && items.length >= maxItems)}
        style={{ marginTop: items.length ? 8 : 0 }}
      >
        + {addLabel}
        {maxItems && <span style={{ marginLeft: 4, opacity: 0.5 }}>({items.length}/{maxItems})</span>}
      </button>
    </div>
  )
}

// ─── Save Bar ─────────────────────────────────────────────────────────────────

export const LeSaveBar = ({ isDirty, isSaving, onSave, onCancel }) => (
  <div className="le-save-bar">
    {isDirty && (
      <span className="le-save-bar-dirty">
        Unsaved changes
      </span>
    )}
    {isDirty && (
      <button
        type="button"
        className="le-btn le-btn-ghost le-btn-sm"
        onClick={onCancel}
        disabled={isSaving}
      >
        Discard
      </button>
    )}
    <button
      type="button"
      className="le-btn le-btn-primary le-btn-sm"
      onClick={onSave}
      disabled={isSaving || !isDirty}
    >
      {isSaving ? 'Saving…' : 'Save'}
    </button>
  </div>
)