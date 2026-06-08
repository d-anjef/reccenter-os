const STEPS = [
  {
    n: '01',
    title: 'Sign up your center',
    desc: 'Create your account, pick a unique subdomain, and tell us about your facilities. Takes 5 minutes.',
  },
  {
    n: '02',
    title: 'Add facilities & pricing',
    desc: 'Configure your courts, gym hours, membership plans, and pricing. Our setup wizard guides you.',
  },
  {
    n: '03',
    title: 'Start accepting bookings',
    desc: 'Share your link. Members book online, pay via Khalti/eSewa/bank, and get instant confirmation.',
  },
]

export default function HowItWorks() {
  return (
    <section className="hiw-section">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

        .hiw-section {
          font-family: 'DM Sans', sans-serif;
          background: #ffffff;
          padding: clamp(80px, 12vh, 140px) clamp(24px, 5vw, 80px);
          position: relative;
          overflow: hidden;
        }

        /* Faint grid */
        .hiw-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px);
          background-size: 80px 80px;
          pointer-events: none;
        }

        .hiw-inner {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Header */
        .hiw-header {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 40px;
          margin-bottom: clamp(56px, 8vh, 96px);
          padding-bottom: clamp(40px, 5vh, 60px);
          border-bottom: 1px solid rgba(0, 0, 0, 0.08);
          flex-wrap: wrap;
        }

        .hiw-label {
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(0, 0, 0, 0.3);
          margin-bottom: 18px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .hiw-label::before {
          content: '';
          display: block;
          width: 24px;
          height: 1px;
          background: rgba(0, 0, 0, 0.3);
        }

        .hiw-h2 {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(36px, 4vw, 58px);
          line-height: 1.0;
          letter-spacing: -0.02em;
          color: #000000;
          margin: 0;
        }

        .hiw-h2 em {
          font-style: italic;
          color: rgba(0, 0, 0, 0.3);
        }

        .hiw-subdesc {
          font-size: clamp(14px, 1.2vw, 16px);
          color: rgba(0, 0, 0, 0.4);
          font-weight: 300;
          line-height: 1.7;
          max-width: 300px;
          text-align: right;
        }

        @media (max-width: 680px) {
          .hiw-subdesc { text-align: left; max-width: 100%; }
        }

        /* Steps */
        .hiw-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0;
        }

        @media (max-width: 720px) {
          .hiw-steps { grid-template-columns: 1fr; }
        }

        .hiw-step {
          padding: 40px 32px 40px 0;
          border-right: 1px solid rgba(0, 0, 0, 0.07);
          padding-right: 40px;
          position: relative;
        }

        .hiw-step:first-child {
          padding-left: 0;
        }

        .hiw-step:not(:first-child) {
          padding-left: 40px;
        }

        .hiw-step:last-child {
          border-right: none;
        }

        @media (max-width: 720px) {
          .hiw-step {
            border-right: none;
            border-bottom: 1px solid rgba(0, 0, 0, 0.07);
            padding: 32px 0 !important;
          }
          .hiw-step:last-child { border-bottom: none; }
        }

        /* Step number — large behind */
        .hiw-step-n {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(72px, 8vw, 110px);
          font-style: italic;
          color: rgba(0, 0, 0, 0.04);
          line-height: 1;
          margin-bottom: -20px;
          letter-spacing: -0.03em;
          user-select: none;
        }

        .hiw-step-counter {
          font-size: 11px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(0, 0, 0, 0.25);
          margin-bottom: 16px;
          font-weight: 400;
        }

        .hiw-step-title {
          font-size: clamp(17px, 1.5vw, 20px);
          font-weight: 600;
          color: #000000;
          margin-bottom: 12px;
          letter-spacing: -0.01em;
          line-height: 1.25;
        }

        .hiw-step-desc {
          font-size: 14px;
          color: rgba(0, 0, 0, 0.45);
          line-height: 1.75;
          font-weight: 300;
        }

        /* Connector dots between steps */
        .hiw-step:not(:last-child)::after {
          content: '→';
          position: absolute;
          right: -13px;
          top: 52px;
          color: rgba(0, 0, 0, 0.12);
          font-size: 18px;
          z-index: 2;
        }

        @media (max-width: 720px) {
          .hiw-step::after { display: none; }
        }
      `}</style>

      <div className="hiw-inner">
        <div className="hiw-header">
          <div>
            <p className="hiw-label">How it works</p>
            <h2 className="hiw-h2">
              Up and running
              <br />
              <em>in 30 minutes.</em>
            </h2>
          </div>
          <p className="hiw-subdesc">
            No technical skills required.
            <br />No setup fees. Cancel anytime.
          </p>
        </div>

        <div className="hiw-steps">
          {STEPS.map((step) => (
            <div key={step.n} className="hiw-step">
              <div className="hiw-step-n">{step.n}</div>
              <div className="hiw-step-counter">Step {step.n}</div>
              <h3 className="hiw-step-title">{step.title}</h3>
              <p className="hiw-step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}