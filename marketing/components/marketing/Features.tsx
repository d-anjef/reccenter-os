import { FEATURES } from '@/lib/constants'

export default function Features() {
  return (
    <section className="features-section">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

        .features-section {
          font-family: 'DM Sans', sans-serif;
          background: #ffffff;
          padding: clamp(80px, 12vh, 140px) clamp(24px, 5vw, 80px);
          position: relative;
          overflow: hidden;
        }

        /* Horizontal rule atmosphere */
        .features-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: clamp(24px, 5vw, 80px);
          right: clamp(24px, 5vw, 80px);
          height: 1px;
          background: #e8e8e8;
        }

        .features-inner {
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Header row — split layout */
        .features-header {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(40px, 6vw, 100px);
          align-items: end;
          margin-bottom: clamp(56px, 8vh, 96px);
          padding-bottom: clamp(40px, 6vh, 64px);
          border-bottom: 1px solid #e8e8e8;
        }

        @media (max-width: 680px) {
          .features-header {
            grid-template-columns: 1fr;
          }
        }

        .features-label {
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

        .features-label::before {
          content: '';
          display: block;
          width: 24px;
          height: 1px;
          background: #aaa;
        }

        .features-h2 {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(36px, 4.5vw, 60px);
          line-height: 1.0;
          letter-spacing: -0.02em;
          color: #0a0a0a;
          margin: 0;
        }

        .features-h2 em {
          font-style: italic;
          color: #c0c0c0;
        }

        .features-desc {
          font-size: clamp(15px, 1.3vw, 17px);
          line-height: 1.75;
          color: #666;
          font-weight: 300;
          max-width: 380px;
          margin: 0;
          align-self: end;
        }

        /* Feature grid — alternating layout */
        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0;
        }

        @media (max-width: 900px) {
          .features-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 560px) {
          .features-grid {
            grid-template-columns: 1fr;
          }
        }

        .feature-card {
          padding: 32px 28px;
          border-right: 1px solid #ebebeb;
          border-bottom: 1px solid #ebebeb;
          position: relative;
          transition: background 0.2s ease;
          cursor: default;
        }

        /* Remove right border on last in each row */
        .feature-card:nth-child(3n) {
          border-right: none;
        }

        @media (max-width: 900px) {
          .feature-card:nth-child(3n) {
            border-right: 1px solid #ebebeb;
          }
          .feature-card:nth-child(2n) {
            border-right: none;
          }
        }

        @media (max-width: 560px) {
          .feature-card {
            border-right: none;
          }
        }

        .feature-card:hover {
          background: #fafafa;
        }

        .feature-card:hover .feature-icon-wrap {
          transform: translateY(-2px);
        }

        .feature-card:hover .feature-num {
          opacity: 1;
        }

        /* Number */
        .feature-num {
          font-family: 'DM Serif Display', serif;
          font-size: 11px;
          font-style: italic;
          color: #d0d0d0;
          letter-spacing: 0.05em;
          margin-bottom: 20px;
          opacity: 0.6;
          transition: opacity 0.2s;
        }

        /* Icon */
        .feature-icon-wrap {
          font-size: 26px;
          margin-bottom: 16px;
          display: inline-block;
          transition: transform 0.25s ease;
          line-height: 1;
        }

        .feature-title {
          font-size: 15px;
          font-weight: 600;
          color: #111;
          margin-bottom: 8px;
          letter-spacing: -0.01em;
          line-height: 1.3;
        }

        .feature-body {
          font-size: 13.5px;
          color: #888;
          line-height: 1.65;
          font-weight: 300;
        }

        /* Bottom-right corner accent on hover */
        .feature-card::after {
          content: '';
          position: absolute;
          bottom: 12px;
          right: 14px;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #d0d0d0;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .feature-card:hover::after {
          opacity: 1;
        }
      `}</style>

      <div className="features-inner">
        {/* Header */}
        <div className="features-header">
          <div>
            <p className="features-label">Platform Features</p>
            <h2 className="features-h2">
              Everything
              <br />
              you need.
              <br />
              <em>Nothing you don't.</em>
            </h2>
          </div>
          <p className="features-desc">
            Replace your spreadsheets, sticky notes, and five different apps
            with one platform built precisely for your recreation business.
          </p>
        </div>

        {/* Grid */}
        <div className="features-grid">
          {FEATURES.map((feature, i) => (
            <div key={feature.title} className="feature-card">
              <div className="feature-num">
                {String(i + 1).padStart(2, '0')}
              </div>
              <div className="feature-icon-wrap">{feature.icon}</div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-body">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}