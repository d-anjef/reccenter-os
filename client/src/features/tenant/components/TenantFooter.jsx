// client/src/features/tenant/components/TenantFooter.jsx
// Public-facing footer for tenant subdomains

import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'

// Inline social icons to avoid extra dependencies
const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
  </svg>
)

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
)

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
)

const TenantFooter = () => {
  const { tenant }     = useTenant()
  const currentYear    = new Date().getFullYear()
  const centerName     = tenant?.name ?? 'Recreation Center'
  const tagline        = tenant?.branding?.tagline ?? 'Your community fitness destination.'
  const contactEmail   = tenant?.email ?? null
  const contactPhone   = tenant?.phone ?? null
  const address        = tenant?.address ?? null
  const social         = tenant?.socialLinks ?? {}

  return (
    <footer className="tp-footer">
      <div className="tp-container">

        <div className="tp-footer-grid">

          {/* Brand block */}
          <div className="tp-footer-brand">
            <div className="tp-footer-name">{centerName}</div>
            <p className="tp-footer-tagline">{tagline}</p>
            {(social.facebook || social.instagram || social.twitter) && (
              <div className="tp-footer-social">
                {social.facebook && (
                  <a href={social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                    <FacebookIcon />
                  </a>
                )}
                {social.instagram && (
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                    <InstagramIcon />
                  </a>
                )}
                {social.twitter && (
                  <a href={social.twitter} target="_blank" rel="noopener noreferrer" aria-label="Twitter">
                    <TwitterIcon />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Explore */}
          <div>
            <h4 className="tp-footer-heading">Explore</h4>
            <ul className="tp-footer-links">
              <li><Link to="/"           className="tp-footer-link">Home</Link></li>
              <li><Link to="/facilities" className="tp-footer-link">Facilities</Link></li>
              <li><Link to="/plans"      className="tp-footer-link">Membership</Link></li>
              <li><Link to="/about"      className="tp-footer-link">About</Link></li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="tp-footer-heading">Account</h4>
            <ul className="tp-footer-links">
              <li><Link to="/auth/login"    className="tp-footer-link">Sign In</Link></li>
              <li><Link to="/auth/register" className="tp-footer-link">Register</Link></li>
              <li><Link to="/contact"       className="tp-footer-link">Contact</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="tp-footer-heading">Get in Touch</h4>
            <ul className="tp-footer-links">
              {contactEmail && (
                <li>
                  <a href={`mailto:${contactEmail}`} className="tp-footer-link">
                    {contactEmail}
                  </a>
                </li>
              )}
              {contactPhone && (
                <li>
                  <a href={`tel:${contactPhone}`} className="tp-footer-link">
                    {contactPhone}
                  </a>
                </li>
              )}
              {address && (
                <li className="tp-footer-link">{address}</li>
              )}
            </ul>
          </div>

        </div>

        <div className="tp-footer-bottom">
          <span>&copy; {currentYear} {centerName}. All rights reserved.</span>
          <span className="tp-footer-powered">
            Powered by <strong>RecCenterOS</strong>
          </span>
        </div>

      </div>
    </footer>
  )
}

export default TenantFooter