// client/src/features/tenant/components/HeroSection.jsx
// Reads hero config from tenant.landingPage.hero with sensible fallbacks

import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'

const ArrowRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
)

// Default stats used when no custom stats configured
const DEFAULT_STATS = [
  { value: '500+', label: 'Active members' },
  { value: '7',    label: 'Days a week'    },
  { value: '5★',   label: 'Member rated'   },
]

const HeroSection = () => {
  const { tenant } = useTenant()

  const centerName = tenant?.name ?? 'Recreation Center'
  const hero       = tenant?.landingPage?.hero ?? {}

  // Headline configuration with smart fallbacks
  const headline       = hero.headline ?? 'Train. Play. Belong.'
  const headlineAccent = hero.headlineAccent ?? headline.split(' ').slice(-1)[0]
  const headlineBase   = headline.endsWith(headlineAccent)
    ? headline.slice(0, headline.length - headlineAccent.length).trim()
    : headline

  // Subtext fallback
  const subtext = hero.subtext ??
    `Welcome to ${centerName}. Reserve facilities, manage your membership, ` +
    `and stay connected with everything happening at our center.`

  // CTA configuration
  const primaryCta = {
    label: hero.primaryCta?.label ?? 'Become a Member',
    link : hero.primaryCta?.link  ?? '/auth/register',
  }
  const secondaryCta = {
    label: hero.secondaryCta?.label ?? 'Explore Facilities',
    link : hero.secondaryCta?.link  ?? '/facilities',
  }

  // Background image with fallback
  const heroImage = hero.backgroundImage ?? tenant?.branding?.heroImage ?? null

  // Stats configuration
  const showStats = hero.showStats !== false
  const stats     = hero.stats?.length ? hero.stats : DEFAULT_STATS

  return (
    <section className="hero">
      <div className="tp-container">
        <div className="hero-grid">

          <div className="hero-content">
            <span className="hero-eyebrow">
              <span className="hero-pulse" />
              Now booking
            </span>

            <h1 className="tp-h1 hero-headline">
              {headlineBase}{' '}
              <span className="hero-highlight">{headlineAccent}</span>
            </h1>

            <p className="tp-lead hero-subtext">{subtext}</p>

            <div className="hero-actions">
              <Link to={primaryCta.link} className="tp-btn tp-btn-primary tp-btn-lg">
                {primaryCta.label}
                <span className="tp-btn-arrow"><ArrowRightIcon /></span>
              </Link>
              <Link to={secondaryCta.link} className="tp-btn tp-btn-secondary tp-btn-lg">
                {secondaryCta.label}
              </Link>
            </div>

            {showStats && stats.length > 0 && (
              <div className="hero-meta">
                {stats.map((stat, i) => (
                  <div key={i} className="hero-meta-group">
                    <div className="hero-meta-item">
                      <span className="hero-meta-value">{stat.value}</span>
                      <span className="hero-meta-label">{stat.label}</span>
                    </div>
                    {i < stats.length - 1 && (
                      <div className="hero-meta-divider" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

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