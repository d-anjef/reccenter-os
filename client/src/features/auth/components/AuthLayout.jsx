// client/src/features/auth/components/AuthLayout.jsx

import { Link } from 'react-router-dom'

const AuthLayout = ({ children, brandPanel }) => {
  return (
    <div className="al-shell">
      {/* LEFT: Brand panel (black, sticky) */}
      <aside className="al-brand-panel">
        <div className="al-brand-top">
          <Link to="/" className="al-brand">
            <div className="al-brand-mark">R</div>
            <span className="al-brand-name">RecCenterOS</span>
          </Link>
        </div>

        <div className="al-brand-body">{brandPanel}</div>

        <div className="al-brand-foot">
          <div className="al-foot-meta">
            <span>© 2026 RecCenterOS</span>
            <a
              href="https://reccenteros.xyz"
              href="localhost:3000"
              target="_blank"
              rel="noreferrer"
            >
              reccenteros.xyz
            </a>
          </div>
        </div>
      </aside>

      {/* RIGHT: Form panel (white) */}
      <main className="al-form-panel">
        <a
          href="https://reccenteros.xyz"
          className="al-mobile-brand"
        >
          <div className="al-brand-mark">R</div>
          <span>RecCenterOS</span>
        </a>

        <div className="al-form-inner">{children}</div>
      </main>
    </div>
  )
}

export default AuthLayout