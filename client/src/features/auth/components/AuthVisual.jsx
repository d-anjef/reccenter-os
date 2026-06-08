// client/src/features/auth/components/AuthVisual.jsx

// ─── LOGIN BRAND PANEL ───────────────────────────────────────
export const LoginVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Run your<br />
        recreation center<br />
        <span className="bp-headline-soft">on autopilot.</span>
      </h2>
      <p className="bp-sub">
        Bookings, payments, members, staff — all in one place.
      </p>
    </div>

    {/* Animated dashboard preview */}
    <div className="bp-preview">
      <div className="bp-preview-bar">
        <span className="bp-dot" />
        <span className="bp-dot" />
        <span className="bp-dot" />
      </div>

      <div className="bp-preview-body">
        <div className="bp-stat-row">
          <div className="bp-stat">
            <div className="bp-stat-label">Bookings today</div>
            <div className="bp-stat-value">247</div>
          </div>
          <div className="bp-stat">
            <div className="bp-stat-label">Revenue</div>
            <div className="bp-stat-value">
              NPR <span className="bp-stat-num">84.2K</span>
            </div>
          </div>
        </div>

        {/* Animated bar chart */}
        <div className="bp-chart">
          <div className="bp-bar" style={{ height: '40%' }} />
          <div className="bp-bar" style={{ height: '65%' }} />
          <div className="bp-bar" style={{ height: '50%' }} />
          <div className="bp-bar" style={{ height: '80%' }} />
          <div className="bp-bar" style={{ height: '70%' }} />
          <div className="bp-bar bp-bar-now" style={{ height: '95%' }} />
          <div className="bp-bar" style={{ height: '55%' }} />
        </div>

        <div className="bp-mini-rows">
          <div className="bp-mini-row">
            <span className="bp-mini-dot bp-mini-dot-green" />
            <span className="bp-mini-text">156 active members</span>
          </div>
          <div className="bp-mini-row">
            <span className="bp-mini-dot bp-mini-dot-amber" />
            <span className="bp-mini-text">3 pending approvals</span>
          </div>
        </div>
      </div>
    </div>

    <div className="bp-features">
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>Real-time slot management</span>
      </div>
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>Khalti &amp; eSewa integrated</span>
      </div>
      <div className="bp-feature">
        <span className="bp-check">✓</span>
        <span>QR check-in &amp; loyalty rewards</span>
      </div>
    </div>
  </>
)

// ─── REGISTER BRAND PANEL ────────────────────────────────────
export const RegisterVisual = () => (
  <>
    <div className="bp-hero">
      <h2 className="bp-headline">
        Built for the way<br />
        recreation centers<br />
        <span className="bp-headline-soft">work in Nepal.</span>
      </h2>
      <p className="bp-sub">
        Join centers across Nepal modernizing their operations.
      </p>
    </div>

    <div className="bp-trial-card">
      <div className="bp-trial-label">FREE TRIAL</div>
      <div className="bp-trial-days">14 days</div>
      <div className="bp-trial-meta">No credit card required</div>

      <div className="bp-trial-divider" />

      <ul className="bp-trial-list">
        <li>
          <span className="bp-check">✓</span>
          All features unlocked
        </li>
        <li>
          <span className="bp-check">✓</span>
          Up to 3 staff accounts
        </li>
        <li>
          <span className="bp-check">✓</span>
          Auto-generated subdomain
        </li>
        <li>
          <span className="bp-check">✓</span>
          Cancel anytime, keep data
        </li>
      </ul>
    </div>

    <div className="bp-quote">
      <p>
        &ldquo;From paper diaries to fully automated bookings in one week.&rdquo;
      </p>
      <div className="bp-quote-by">— Anjef Dangol, Kathmandu</div>
    </div>
  </>
)