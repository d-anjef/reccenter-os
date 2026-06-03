
import { Link } from 'react-router-dom'

const TenantStub = ({ title, description }) => (
  <section className="tp-section">
    <div className="tp-container">
      <div className="section-header">
        <p className="tp-eyebrow">Coming soon</p>
        <h1 className="tp-h2">{title}</h1>
        <p className="tp-lead tp-mt-3">{description}</p>
        <div className="tp-mt-6">
          <Link to="/" className="tp-btn tp-btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  </section>
)

export default TenantStub