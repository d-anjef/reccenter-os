import { useState, useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { LeToggle, LeSaveBar } from './LandingFormControls'
import {
  updateLandingSectionApi,
  uploadGalleryImagesApi,
  deleteGalleryImageApi,
} from '../../services/landingPage.api'

const DEFAULT_GALLERY = { enabled: false, images: [] }

const GalleryEditor = ({ initialData, onSaved }) => {
  const fileInputRef              = useRef(null)
  const [data,        setData]    = useState(initialData ?? DEFAULT_GALLERY)
  const [isSaving,    setSaving]  = useState(false)
  const [isUploading, setUploading] = useState(false)
  const [isDirty,     setDirty]   = useState(false)

  useEffect(() => {
    setData(initialData ?? DEFAULT_GALLERY)
    setDirty(false)
  }, [initialData])

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return

    if (files.some((f) => f.size > 5 * 1024 * 1024)) {
      toast.error('Each image must be under 5MB')
      return
    }

    setUploading(true)
    try {
      const res     = await uploadGalleryImagesApi(files)
      const gallery = res.data?.data
      setData(gallery)
      toast.success(`${files.length} image${files.length > 1 ? 's' : ''} uploaded`)
      onSaved?.()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Upload failed')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDelete = async (index) => {
    if (!window.confirm('Remove this image?')) return
    try {
      const res = await deleteGalleryImageApi(index)
      setData(res.data?.data ?? data)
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

  const save = async () => {
    setSaving(true)
    try {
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

  return (
    <div className="le-section-block">
      <div>
        <h3 className="le-section-heading">Gallery</h3>
        <p className="le-section-intro">
          Showcase your space with photos.
        </p>
      </div>

      <LeToggle
        label="Show Gallery on landing page"
        checked={data.enabled}
        onChange={(v) => { setData((p) => ({ ...p, enabled: v })); setDirty(true) }}
      />

      <div className="le-field">
        <label className="le-label">
          Images
          <span className="le-label-hint">{data.images?.length ?? 0} uploaded</span>
        </label>

        {data.images?.length > 0 && (
          <div className="le-gallery-grid" style={{ marginBottom: 10 }}>
            {data.images.map((img, i) => (
              <div key={i} className="le-gallery-item">
                <div className="le-gallery-item-img">
                  <img src={img.url} alt={img.caption || `Image ${i + 1}`} />
                </div>
                <div className="le-gallery-item-footer">
                  <input
                    type="text"
                    className="le-input"
                    value={img.caption ?? ''}
                    onChange={(e) => updateCaption(i, e.target.value)}
                    placeholder="Caption (optional)"
                    style={{ fontSize: 12, height: 30, padding: '0 8px' }}
                  />
                  <button
                    type="button"
                    className="le-btn le-btn-danger le-btn-sm"
                    onClick={() => handleDelete(i)}
                    style={{ width: '100%' }}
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
          {isUploading ? 'Uploading…' : '+ Upload Images'}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleUpload}
          style={{ display: 'none' }}
        />

        <span className="le-hint">
          JPG, PNG, WebP · up to 10 at once · max 5MB each
        </span>
      </div>

      <LeSaveBar
        isDirty={isDirty}
        isSaving={isSaving}
        onSave={save}
        onCancel={() => { setData(initialData ?? DEFAULT_GALLERY); setDirty(false) }}
      />
    </div>
  )
}

export default GalleryEditor