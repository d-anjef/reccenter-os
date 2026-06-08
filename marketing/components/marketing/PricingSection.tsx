import Link from 'next/link'
import { Check } from 'lucide-react'
import { PLANS, SITE } from '@/lib/constants'
import { cn } from '@/lib/utils'

export default function PricingSection() {
  return (
    <section className="pricing-section">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

        .pricing-section {
          font-family: 'DM Sans', sans-serif;
          background: #ffffff;
          padding: clamp(80px, 12vh, 140px) clamp(24px, 5vw, 80px);
          position: relative;
        }

        .pricing-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: clamp(24px, 5vw, 80px);
          right: clamp(24px, 5vw, 80px);
          height: 1px;
          background: #e8e8e8;
        }

        .pricing-inner {
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Header */
        .pricing-header {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(40px, 6vw, 100px);
          align-items: end;
          margin-bottom: clamp(56px, 8vh, 80px);
          padding-bottom: clamp(40px, 5vh, 60px);
          border-bottom: 1px solid #e8e8e8;
        }

        @media (max-width: 680px) {
          .pricing-header { grid-template-columns: 1fr; }
        }

        .pricing-label {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #aaa;
          margin-bottom: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .pricing-label::before {
          content: '';
          display: block;
          width: 24px;
          height: 1px;
          background: #aaa;
        }

        .pricing-h2 {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(36px, 4vw, 58px);
          line-height: 1.0;
          letter-spacing: -0.02em;
          color: #0a0a0a;
          margin: 0;
        }

        .pricing-h2 em {
          font-style: italic;
          color: #c8c8c8;
        }

        .pricing-subdesc {
          font-size: clamp(14px, 1.2vw, 16px);
          color: #888;
          font-weight: 300;
          line-height: 1.7;
          max-width: 320px;
          align-self: end;
        }

        /* Plans grid */
        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
          border: 1px solid #e8e8e8;
        }

        @media (max-width: 960px) {
          .pricing-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 560px) {
          .pricing-grid { grid-template-columns: 1fr; }
        }

        .plan-card {
          padding: 32px 28px;
          border-right: 1px solid #e8e8e8;
          display: flex;
          flex-direction: column;
          position: relative;
          transition: background 0.2s;
        }

        .plan-card:last-child {
          border-right: none;
        }

        @media (max-width: 960px) {
          .plan-card:nth-child(2n) { border-right: none; }
          .plan-card:nth-child(-n+2) { border-bottom: 1px solid #e8e8e8; }
        }

        @media (max-width: 560px) {
          .plan-card { border-right: none; border-bottom: 1px solid #e8e8e8; }
          .plan-card:last-child { border-bottom: none; }
        }

        /* Highlighted plan */
        .plan-card.is-highlighted {
          background: #0a0a0a;
        }

        .plan-card.is-highlighted .plan-name { color: #fff; }
        .plan-card.is-highlighted .plan-desc { color: rgba(255,255,255,0.4); }
        .plan-card.is-highlighted .plan-price { color: #fff; }
        .plan-card.is-highlighted .plan-duration { color: rgba(255,255,255,0.35); }
        .plan-card.is-highlighted .feature-text { color: rgba(255,255,255,0.65); }
        .plan-card.is-highlighted .feature-check { color: rgba(255,255,255,0.5); }
        .plan-card.is-highlighted .plan-divider { background: rgba(255,255,255,0.08); }

        /* Popular badge */
        .plan-badge {
          display: inline-block;
          font-size: 9px;
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #0a0a0a;
          background: #f0f0f0;
          padding: 4px 8px;
          margin-bottom: 16px;
          border-radius: 2px;
          width: fit-content;
        }

        .plan-card.is-highlighted .plan-badge {
          background: rgba(255,255,255,0.12);
          color: rgba(255,255,255,0.7);
        }

        /* Plan header */
        .plan-name {
          font-size: 15px;
          font-weight: 600;
          color: #111;
          margin-bottom: 4px;
          letter-spacing: -0.01em;
        }

        .plan-desc {
          font-size: 12px;
          color: #aaa;
          font-weight: 300;
          line-height: 1.5;
          margin-bottom: 24px;
        }

        .plan-divider {
          height: 1px;
          background: #ebebeb;
          margin-bottom: 24px;
        }

        /* Price */
        .plan-price {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(28px, 3vw, 38px);
          color: #0a0a0a;
          line-height: 1;
          letter-spacing: -0.02em;
          margin-bottom: 4px;
        }

        .plan-duration {
          font-size: 11px;
          color: #bbb;
          font-weight: 300;
          letter-spacing: 0.04em;
          margin-bottom: 28px;
        }

        /* Features */
        .plan-features {
          list-style: none;
          margin: 0 0 28px 0;
          padding: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .plan-feature {
          display: flex;
          align-items: flex-start;
          gap: 10px;
        }

        .feature-check {
          color: #aaa;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .plan-card.is-highlighted .feature-check {
          color: rgba(255,255,255,0.4);
        }

        .feature-text {
          font-size: 13px;
          color: #555;
          line-height: 1.5;
          font-weight: 300;
        }

        /* CTA buttons */
        .plan-cta {
          display: block;
          text-align: center;
          padding: 12px 20px;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.02em;
          text-decoration: none;
          border-radius: 2px;
          transition: all 0.2s;
          cursor: pointer;
        }

        .plan-cta.outline {
          border: 1px solid #e0e0e0;
          color: #333;
          background: transparent;
        }

        .plan-cta.outline:hover {
          border-color: #aaa;
          color: #0a0a0a;
        }

        .plan-cta.solid {
          background: #ffffff;
          color: #0a0a0a;
          border: 1px solid transparent;
        }

        .plan-cta.solid:hover {
          background: #f0f0f0;
        }

        /* Footer note */
        .pricing-note {
          margin-top: 28px;
          text-align: center;
          font-size: 12px;
          color: #bbb;
          font-weight: 300;
          letter-spacing: 0.02em;
        }
      `}</style>

      <div className="pricing-inner">
        {/* Header */}
        <div className="pricing-header">
          <div>
            <p className="pricing-label">Pricing</p>
            <h2 className="pricing-h2">
              Simple,
              <br />
              transparent
              <br />
              <em>pricing.</em>
            </h2>
          </div>
          <p className="pricing-subdesc">
            Start free. Upgrade when you grow.
            <br />No hidden fees, ever.
          </p>
        </div>

        {/* Plans */}
        <div className="pricing-grid">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={cn('plan-card', plan.highlighted && 'is-highlighted')}
            >
              {plan.highlighted && (
                <div className="plan-badge">Most popular</div>
              )}

              <div className="plan-name">{plan.name}</div>
              <div className="plan-desc">{plan.description}</div>
              <div className="plan-divider" />

              <div className="plan-price">{plan.priceLabel}</div>
              <div className="plan-duration">{plan.duration}</div>

              <ul className="plan-features">
                {plan.features.map((f) => (
                  <li key={f} className="plan-feature">
                    <Check size={14} className="feature-check" />
                    <span className="feature-text">{f}</span>
                  </li>
                ))}
              </ul>

              {plan.id === 'enterprise' ? (
                <Link href="/contact" className="plan-cta outline">
                  {plan.cta}
                </Link>
              ) : (
                <a
                  href={`${SITE.appUrl}/auth/register`}
                  className={cn(
                    'plan-cta',
                    plan.highlighted ? 'solid' : 'outline'
                  )}
                >
                  {plan.cta}
                </a>
              )}
            </div>
          ))}
        </div>

        <p className="pricing-note">
          All plans include free updates · Prices in NPR · VAT extra where applicable
        </p>
      </div>
    </section>
  )
}