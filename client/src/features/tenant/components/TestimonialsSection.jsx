// client/src/features/tenant/components/TestimonialsSection.jsx
// Member testimonials with rating

import { useTenant } from '../../../context/TenantContext'

const StarIcon = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
)

const QuoteIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" opacity="0.15">
    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
  </svg>
)

const TestimonialsSection = () => {
  const { tenant }   = useTenant()
  const testimonials = tenant?.landingPage?.testimonials

  if (!testimonials?.enabled || !testimonials.items?.length) return null

  return (
    <section className="tp-section">
      <div className="tp-container">

        <div className="section-header">
          <p className="tp-eyebrow">Community</p>
          <h2 className="tp-h2">What members are saying</h2>
        </div>

        <div className="testimonials-grid">
          {testimonials.items.map((item, i) => (
            <article key={i} className="testimonial-card">
              <div className="testimonial-quote-icon">
                <QuoteIcon />
              </div>

              {item.rating > 0 && (
                <div className="testimonial-stars" aria-label={`${item.rating} of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <StarIcon key={n} filled={n <= item.rating} />
                  ))}
                </div>
              )}

              <p className="testimonial-quote">{item.quote}</p>

              <div className="testimonial-author">
                {item.photo
                  ? <img src={item.photo} alt={item.name} className="testimonial-photo" />
                  : (
                    <div className="testimonial-photo-fallback">
                      {item.name?.charAt(0) ?? '?'}
                    </div>
                  )
                }
                <div>
                  <div className="testimonial-name">{item.name}</div>
                  {item.role && (
                    <div className="testimonial-role">{item.role}</div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  )
}

export default TestimonialsSection