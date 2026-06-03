// client/src/features/center/components/landing/GalleryEditor.jsx

import { useState, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { LeToggle, LeSaveBar } from './LandingFormControls'
import {
  updateLandingSectionApi,
  uploadGalleryImagesApi,
  deleteGalleryImageApi,
} from '../../services/landingPage.api'

const DEFAULT_GALLERY = {
  enabled: false,
  images : [],
}

const GalleryEditor = ({ initialData, onSaved }) => {
  const fileInputRef           = useRef(null)
  const [data,     setData]    = useState(initialData ?? DEFAULT_GALLERY)
  const [isSaving, setSaving]  = useState(false)
  const [isUploading, setUploading] = useState(false)
  const [isDirty,  setDirty]   = useState(false)

  useEffect(() => {
    setData(initialData ?? DEFAULT_GALLERY)
    setDirty(false)
  }, [initialData])

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    const oversize = files.find((f) => f.size > 5 * 1024 * 1024)
    if (oversize) {
      toast.error('Each image must be under 5MB')
      return
    }

    try {
      setUploading(true)
      const response = await uploadGalleryImagesApi(files)
      const gallery  = response.data?.data
      setData(gallery)
      toast.success(`${files.length} image(s) uploaded`)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (index) => {
    if (!confirm('Remove this image?')) return
    try {
      const response = await deleteGalleryImageApi(index)
      setData(response.data?.data ?? data)
      toast.success('Image removed')
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Delete failed')
    }
  }

  const updateCaption = (index, caption) => {
    const next = { ...data, images: [...data.images] }
    next.images[index] = { ...next.images[index], caption }
    setData(next)
    setDirty(true)
  }

  const toggleEnabled = (v) => {
    setData((prev) => ({ ...prev, enabled: v }))
    setDirty(true)
  }

  const save = async () => {
    try {
      setSaving(true)
      await updateLandingSectionApi('gallery', data)
      toast.success('Gallery saved')
      setDirty(false)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    setData(initialData ?? DEFAULT_GALLERY)
    setDirty(false)
  }

  return (
    <div className="le-section-block">

      <div>
        <h3 className="le-section-heading">Gallery</h3>
        <p className="le-section-intro">
          Showcase your space with photos. Drag/drop coming soon.
        </p>
      </div>

      <LeToggle
        label="Show Gallery section on landing page"
        checked={data.enabled}
        onChange={toggleEnabled}
      />

      <div>
        <label className="le-label" style={{ display: 'block', marginBottom: 10 }}>
          Images ({data.images?.length ?? 0})
        </label>

        {data.images?.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 12,
            marginBottom: 12,
          }}>
            {data.images.map((img, i) => (
              <div key={i} style={{
                position: 'relative',
                background: 'var(--color-input-bg, #0f172a)',
                border: '1px solid var(--color-border, #334155)',
                borderRadius: 8,
                overflow: 'hidden',
              }}>
                <div style={{ aspectRatio: '1', overflow: 'hidden' }}>
                  <img
                    src={img.url}
                    alt={img.caption || `Image ${i + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div style={{ padding: 10 }}>
                  <input
                    type="text"
                    className="le-input"
                    value={img.caption ?? ''}
                    onChange={(e) => updateCaption(i, e.target.value)}
                    placeholder="Caption (optional)"
                    style={{ fontSize: 12, padding: '6px 10px' }}
                  />
                  <button
                    type="button"
                    className="le-btn le-btn-danger le-btn-sm"
                    onClick={() => handleDelete(i)}
                    style={{ marginTop: 8, width: '100%' }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          className="le-btn le-btn-secondary"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
        >
          {isUploading ? 'Uploading...' : '+ Upload Images'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleUpload}
          style={{ display: 'none' }}
        />

        <p className="le-hint" style={{ marginTop: 8 }}>
          JPG, PNG, WebP. Up to 10 images at once. Max 5MB each.
        </p>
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

export default GalleryEditor