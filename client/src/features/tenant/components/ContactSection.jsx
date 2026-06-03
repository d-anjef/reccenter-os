// client/src/features/tenant/components/ContactSection.jsx
// Contact info, operating hours, and call-to-action

import { Link } from 'react-router-dom'
import { useTenant } from '../../../context/TenantContext'
import OperatingHoursCard from './OperatingHoursCard'

const MapPinIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

const PhoneIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
)

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
)

const ContactSection = () => {
  const { tenant } = useTenant()

  const address = tenant?.address ?? null
  const city    = tenant?.city    ?? null
  const phone   = tenant?.phone   ?? null
  const email   = tenant?.email   ?? null

  const fullAddress = [address, city].filter(Boolean).join(', ')
  const mapsQuery   = encodeURIComponent(fullAddress || tenant?.name || '')
  const mapsUrl     = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`

  return (
    <section className="tp-section tp-section-alt">
      <div className="tp-container">

        <div className="section-header">
          <p className="tp-eyebrow">Visit us</p>
          <h2 className="tp-h2">Get in touch</h2>
          <p className="tp-lead tp-mt-3">
            Have questions? Want a tour? We are here to help you get started.
          </p>
        </div>

        <div className="contact-grid">

          {/* Contact info cards */}
          <div className="contact-info">
            {fullAddress && (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-card"
              >
                <div className="contact-card-icon">
                  <MapPinIcon />
                </div>
                <div className="contact-card-body">
                  <span className="contact-card-label">Address</span>
                  <span className="contact-card-value">{fullAddress}</span>
                  <span className="contact-card-link">Get directions</span>
                </div>
              </a>
            )}

            {phone && (
              <a href={`tel:${phone}`} className="contact-card">
                <div className="contact-card-icon">
                  <PhoneIcon />
                </div>
                <div className="contact-card-body">
                  <span className="contact-card-label">Phone</span>
                  <span className="contact-card-value">{phone}</span>
                  <span className="contact-card-link">Call now</span>
                </div>
              </a>
            )}

            {email && (
              <a href={`mailto:${email}`} className="contact-card">
                <div className="contact-card-icon">
                  <MailIcon />
                </div>
                <div className="contact-card-body">
                  <span className="contact-card-label">Email</span>
                  <span className="contact-card-value">{email}</span>
                  <span className="contact-card-link">Send a message</span>
                </div>
              </a>
            )}

            <Link to="/auth/register" className="tp-btn tp-btn-primary tp-btn-lg contact-cta">
              Join Today
            </Link>
          </div>

          {/* Operating hours */}
          <OperatingHoursCard />

        </div>

      </div>
    </section>
  )
}

export default ContactSection