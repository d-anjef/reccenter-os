// client/src/features/tenant/components/HeroSection.jsx
// Top-of-page hero with headline, subtext, and CTAs

import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

const HeroSection = () => {
  const { tenant } = useTenant()

  const centerName = tenant?.name ?? 'Recreation Center'
  const heroImage  = tenant?.branding?.heroImage ?? null
  const tagline    = tenant?.branding?.tagline   ?? 'Train. Play. Belong.'

  return (
    <section className="hero">
      <div className="tp-container">
        <div className="hero-grid">

          {/* Text column */}
          <div className="hero-content">
            <span className="hero-eyebrow">
              <span className="hero-pulse" />
              Now booking
            </span>

            <h1 className="tp-h1 hero-headline">
              {tagline.split(' ').slice(0, -1).join(' ')}{' '}
              <span className="hero-highlight">
                {tagline.split(' ').slice(-1)[0]}
              </span>
            </h1>

            <p className="tp-lead hero-subtext">
              Welcome to {centerName}. Reserve facilities, manage your membership,
              and stay connected with everything happening at our center.
            </p>

            <div className="hero-actions">
              <Link to="/auth/register" className="tp-btn tp-btn-primary tp-btn-lg">
                Become a Member
                <span className="tp-btn-arrow"><ArrowRightIcon /></span>
              </Link>
              <Link to="/facilities" className="tp-btn tp-btn-secondary tp-btn-lg">
                Explore Facilities
              </Link>
            </div>

            <div className="hero-meta">
              <div className="hero-meta-item">
                <span className="hero-meta-value">500+</span>
                <span className="hero-meta-label">Active members</span>
              </div>
              <div className="hero-meta-divider" />
              <div className="hero-meta-item">
                <span className="hero-meta-value">7</span>
                <span className="hero-meta-label">Days a week</span>
              </div>
              <div className="hero-meta-divider" />
              <div className="hero-meta-item">
                <span className="hero-meta-value">5★</span>
                <span className="hero-meta-label">Member rated</span>
              </div>
            </div>
          </div>

          {/* Visual column */}
          <div className="hero-visual">
            {heroImage ? (
              <img src={heroImage} alt={centerName} className="hero-image" />
            ) : (
              <div className="hero-placeholder">
                <div className="hero-placeholder-card hero-placeholder-card-1" />
                <div className="hero-placeholder-card hero-placeholder-card-2" />
                <div className="hero-placeholder-card hero-placeholder-card-3" />
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}

export default HeroSection