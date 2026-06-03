// client/src/features/tenant/components/GallerySection.jsx
// Photo gallery, rendered only when enabled and has images

import { useState } from 'react'
import { useTenant } from '../../../context/TenantContext'

const CloseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6"  y1="6" x2="18" y2="18" />
  </svg>
)

const GallerySection = () => {
  const { tenant }            = useTenant()
  const [activeIndex, setActive] = useState(null)
  const gallery               = tenant?.landingPage?.gallery

  if (!gallery?.enabled || !gallery.images?.length) return null

  const images = gallery.images

  return (
    <>
      <section className="tp-section tp-section-alt">
        <div className="tp-container">

          <div className="section-header">
            <p className="tp-eyebrow">Gallery</p>
            <h2 className="tp-h2">Inside our space</h2>
          </div>

          <div className="gallery-grid">
            {images.map((img, i) => (
              <button
                key={i}
                className="gallery-tile"
                onClick={() => setActive(i)}
                aria-label={img.caption || `Gallery image ${i + 1}`}
              >
                <img src={img.url} alt={img.caption || ''} />
                {img.caption && (
                  <div className="gallery-tile-caption">{img.caption}</div>
                )}
              </button>
            ))}
          </div>

        </div>
      </section>

      {/* Lightbox */}
      {activeIndex !== null && (
        <div className="gallery-lightbox" onClick={() => setActive(null)}>
          <button
            className="gallery-lightbox-close"
            onClick={() => setActive(null)}
            aria-label="Close"
          >
            <CloseIcon />
          </button>
          <img
            src={images[activeIndex].url}
            alt={images[activeIndex].caption || ''}
            onClick={(e) => e.stopPropagation()}
          />
          {images[activeIndex].caption && (
            <div className="gallery-lightbox-caption">
              {images[activeIndex].caption}
            </div>
          )}
        </div>
      )}
    </>
  )
}

export default GallerySection