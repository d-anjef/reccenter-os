// client/src/features/tenant/components/AboutSection.jsx
// Optional about section, rendered only when enabled in landingPage config

import { useTenant } from '../../../context/TenantContext'

const AboutSection = () => {
  const { tenant } = useTenant()
  const about = tenant?.landingPage?.about

  if (!about?.enabled) return null

  const heading = about.heading ?? `About ${tenant?.name ?? 'us'}`
  const content = about.content ?? ''
  const image   = about.image   ?? null

  return (
    <section className="tp-section">
      <div className="tp-container">
        <div className="about-grid">

          <div className="about-content">
            <p className="tp-eyebrow">Our story</p>
            <h2 className="tp-h2">{heading}</h2>
            <div className="about-text">
              {content.split('\n').filter(Boolean).map((para, i) => (
                <p key={i} className="tp-text">{para}</p>
              ))}
            </div>
          </div>

          {image && (
            <div className="about-visual">
              <img src={image} alt={heading} className="about-image" />
            </div>
          )}

        </div>
      </div>
    </section>
  )
}

export default AboutSection