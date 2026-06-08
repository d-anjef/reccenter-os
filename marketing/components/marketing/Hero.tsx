'use client'

import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { SITE } from '@/lib/constants'

export default function Hero() {
  return (
    <section className="hero-section">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

        .hero-section {
          font-family: 'DM Sans', sans-serif;
          background: #ffffff;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
          padding: 0 clamp(24px, 5vw, 80px);
        }

        /* Fine grid lines */
        .hero-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(to right, rgba(0,0,0,0.04) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0,0,0,0.04) 1px, transparent 1px);
          background-size: 80px 80px;
          mask-image: radial-gradient(ellipse 80% 60% at 50% 0%, black 40%, transparent 100%);
          pointer-events: none;
          z-index: 0;
        }

        .hero-inner {
          position: relative;
          z-index: 1;
          max-width: 1200px;
          width: 100%;
          margin: 0 auto;
          padding-top: clamp(80px, 12vh, 140px);
          padding-bottom: clamp(80px, 10vh, 120px);
        }

        /* Top bar */
        .hero-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: clamp(48px, 8vh, 96px);
          flex-wrap: wrap;
          gap: 16px;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #1a1a1a;
          border: 1px solid #e0e0e0;
          padding: 8px 14px;
          border-radius: 2px;
          background: #fafafa;
          animation: fadeSlideDown 0.6s ease forwards;
          opacity: 0;
        }

        .badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
          animation: pulse 2s ease infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }

        .hero-count {
          font-size: 12px;
          color: #999;
          font-weight: 300;
          letter-spacing: 0.05em;
          animation: fadeSlideDown 0.6s 0.1s ease forwards;
          opacity: 0;
        }

        /* Headline block */
        .hero-headline-block {
          margin-bottom: clamp(32px, 5vh, 56px);
        }

        .hero-eyebrow {
          font-family: 'DM Sans', sans-serif;
          font-size: 12px;
          font-weight: 400;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #999;
          margin-bottom: 20px;
          animation: fadeSlideUp 0.7s 0.2s ease forwards;
          opacity: 0;
        }

        .hero-h1 {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(52px, 8vw, 112px);
          line-height: 0.95;
          letter-spacing: -0.02em;
          color: #0a0a0a;
          margin: 0 0 0 -4px;
          animation: fadeSlideUp 0.8s 0.3s ease forwards;
          opacity: 0;
        }

        .hero-h1 em {
          font-style: italic;
          color: #0a0a0a;
        }

        .hero-h1 .word-muted {
          color: #c8c8c8;
        }

        /* Two-col layout below headline */
        .hero-body {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(40px, 6vw, 100px);
          align-items: start;
          margin-bottom: clamp(60px, 10vh, 100px);
        }

        @media (max-width: 720px) {
          .hero-body {
            grid-template-columns: 1fr;
          }
        }

        .hero-left {
          animation: fadeSlideUp 0.8s 0.45s ease forwards;
          opacity: 0;
        }

        .hero-desc {
          font-size: clamp(15px, 1.4vw, 17px);
          line-height: 1.75;
          color: #555;
          font-weight: 300;
          margin-bottom: 36px;
          max-width: 420px;
        }

        .hero-ctas {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: #0a0a0a;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.03em;
          padding: 14px 24px;
          border-radius: 2px;
          text-decoration: none;
          transition: background 0.2s, gap 0.2s;
          border: 1.5px solid #0a0a0a;
        }

        .btn-primary:hover {
          background: #333;
          gap: 14px;
        }

        .btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #0a0a0a;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.03em;
          padding: 14px 0;
          text-decoration: none;
          border-bottom: 1px solid #0a0a0a;
          transition: gap 0.2s, opacity 0.2s;
        }

        .btn-secondary:hover {
          gap: 12px;
          opacity: 0.6;
        }

        /* Right side — trust stack */
        .hero-right {
          animation: fadeSlideUp 0.8s 0.55s ease forwards;
          opacity: 0;
          padding-top: 4px;
        }

        .trust-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .trust-item {
          display: grid;
          grid-template-columns: 48px 1fr;
          gap: 20px;
          padding: 22px 0;
          border-bottom: 1px solid #ebebeb;
          align-items: start;
        }

        .trust-item:first-child {
          border-top: 1px solid #ebebeb;
        }

        .trust-num {
          font-family: 'DM Serif Display', serif;
          font-size: 28px;
          color: #e8e8e8;
          line-height: 1;
          font-style: italic;
        }

        .trust-label {
          font-size: 13px;
          font-weight: 500;
          color: #1a1a1a;
          margin-bottom: 3px;
          letter-spacing: 0.02em;
        }

        .trust-sub {
          font-size: 12px;
          color: #999;
          font-weight: 300;
          line-height: 1.5;
        }

        /* Dashboard preview */
        .hero-preview {
          animation: fadeSlideUp 0.9s 0.7s ease forwards;
          opacity: 0;
          position: relative;
        }

        .preview-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }

        .preview-tag {
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #aaa;
          font-weight: 400;
        }

        .preview-line {
          height: 1px;
          flex: 1;
          background: #ebebeb;
          margin: 0 20px;
        }

        .preview-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background: #f7f7f7;
          border: 1px solid #e8e8e8;
          border-radius: 4px;
          overflow: hidden;
          box-shadow: 0 24px 80px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04);
        }

        /* Fake dashboard UI inside preview */
        .fake-dash {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
        }

        .fake-topbar {
          height: 36px;
          background: #fff;
          border-bottom: 1px solid #efefef;
          display: flex;
          align-items: center;
          padding: 0 16px;
          gap: 8px;
        }

        .fake-dot {
          width: 8px; height: 8px; border-radius: 50%;
        }

        .fake-title-bar {
          width: 80px; height: 8px; border-radius: 2px; background: #e8e8e8; margin-left: 12px;
        }

        .fake-nav-item {
          height: 7px; border-radius: 2px; background: #efefef;
        }

        .fake-body {
          flex: 1;
          display: grid;
          grid-template-columns: 140px 1fr;
        }

        .fake-sidebar {
          background: #fafafa;
          border-right: 1px solid #efefef;
          padding: 14px 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .fake-si {
          height: 7px; border-radius: 2px; background: #eaeaea;
        }

        .fake-si.active {
          background: #d0d0d0; width: 80%;
        }

        .fake-main {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .fake-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
        }

        .fake-card {
          background: #fff;
          border: 1px solid #efefef;
          border-radius: 4px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .fake-card-label {
          height: 5px; border-radius: 2px; background: #eee; width: 60%;
        }

        .fake-card-val {
          height: 11px; border-radius: 2px; background: #e0e0e0; width: 80%;
        }

        .fake-chart-row {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 8px;
          flex: 1;
        }

        .fake-chart {
          background: #fff;
          border: 1px solid #efefef;
          border-radius: 4px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .fake-bars {
          flex: 1;
          display: flex;
          align-items: flex-end;
          gap: 4px;
          padding-top: 8px;
        }

        .fake-bar {
          flex: 1;
          background: #e8e8e8;
          border-radius: 2px 2px 0 0;
        }

        .fake-bar:nth-child(3) { background: #1a1a1a; }
        .fake-bar:nth-child(6) { background: #c0c0c0; }

        .fake-table {
          background: #fff;
          border: 1px solid #efefef;
          border-radius: 4px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .fake-row {
          height: 6px; border-radius: 2px; background: #eee;
        }

        .fake-row:first-child {
          background: #e0e0e0;
        }

        /* Animations */
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="hero-inner">
        {/* Top bar */}
        <div className="hero-topbar">
          <div className="hero-badge">
            <span className="badge-dot" />
            Now available in Nepal
          </div>
          <span className="hero-count">Futsal · Gym · Pool · Multi-Facility</span>
        </div>

        {/* Headline */}
        <div className="hero-headline-block">
          <p className="hero-eyebrow">Recreation Management Platform</p>
          <h1 className="hero-h1">
            Run your center
            <br />
            <em>on</em> <span className="word-muted">autopilot.</span>
          </h1>
        </div>

        {/* Body — two columns */}
        <div className="hero-body">
          <div className="hero-left">
            <p className="hero-desc">
              Bookings, payments, memberships, and staff — unified in one
              platform built for futsal courts, gyms, swimming pools, and
              multi-facility centers across Nepal.
            </p>
            <div className="hero-ctas">
              <a
                href={`${SITE.appUrl}/auth/register`}
                className="btn-primary"
              >
                Start free trial
                <ArrowRight size={15} />
              </a>
              <Link href="/demo" className="btn-secondary">
                Book a demo
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          <div className="hero-right">
            <ul className="trust-list">
              {[
                {
                  n: '01',
                  label: '14-day free trial',
                  sub: 'Full access. No commitment required.',
                },
                {
                  n: '02',
                  label: 'No credit card needed',
                  sub: 'Sign up and get started instantly.',
                },
                {
                  n: '03',
                  label: 'Setup in 30 minutes',
                  sub: 'Guided onboarding from day one.',
                },
              ].map((item) => (
                <li key={item.n} className="trust-item">
                  <span className="trust-num">{item.n}</span>
                  <div>
                    <div className="trust-label">{item.label}</div>
                    <div className="trust-sub">{item.sub}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="hero-preview">
          <div className="preview-label">
            <span className="preview-tag">Platform preview</span>
            <div className="preview-line" />
            <span className="preview-tag">Dashboard</span>
          </div>

          <div className="preview-frame">
            {/* Fake dashboard UI */}
            <div className="fake-dash">
              <div className="fake-topbar">
                <div className="fake-dot" style={{ background: '#ff5f57' }} />
                <div className="fake-dot" style={{ background: '#febc2e' }} />
                <div className="fake-dot" style={{ background: '#28c840' }} />
                <div className="fake-title-bar" />
                <div style={{ flex: 1 }} />
                {[90, 60, 75, 55].map((w, i) => (
                  <div key={i} className="fake-nav-item" style={{ width: w }} />
                ))}
              </div>
              <div className="fake-body">
                <div className="fake-sidebar">
                  {[100, 70, 85, 65, 80, 60, 75].map((w, i) => (
                    <div
                      key={i}
                      className={`fake-si${i === 1 ? ' active' : ''}`}
                      style={{ width: `${w}%` }}
                    />
                  ))}
                </div>
                <div className="fake-main">
                  <div className="fake-cards">
                    {[0, 1, 2, 3].map((i) => (
                      <div key={i} className="fake-card">
                        <div className="fake-card-label" />
                        <div className="fake-card-val" />
                      </div>
                    ))}
                  </div>
                  <div className="fake-chart-row">
                    <div className="fake-chart">
                      <div className="fake-card-label" style={{ width: '40%' }} />
                      <div className="fake-bars">
                        {[55, 70, 85, 60, 95, 75, 65, 80, 50, 90].map((h, i) => (
                          <div
                            key={i}
                            className="fake-bar"
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="fake-table">
                      <div className="fake-card-label" style={{ width: '50%' }} />
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className="fake-row"
                          style={{ width: `${[100, 85, 92, 78, 88, 75][i]}%` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}