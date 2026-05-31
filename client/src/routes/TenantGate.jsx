// client/src/routes/TenantGate.jsx
// Wraps tenant routes — shows loading/error if center not found

import { useTenant } from '../context/TenantContext'

const TenantGate = ({ children }) => {
  const { tenant, isLoading, error } = useTenant()

  if (isLoading) {
    return (
      <div className="tenant-gate-loading">
        <div className="spinner" />
        <p>Loading center...</p>
      </div>
    )
  }

  if (error || !tenant) {
    return (
      <div className="tenant-gate-error">
        <div className="tenant-gate-error-icon">🏢</div>
        <h2>Center Not Found</h2>
        <p>
          {error ?? 'This center does not exist or has been deactivated.'}
        </p>
        <a href="https://reccenteros.com" className="tenant-gate-link">
          ← Back to RecCenterOS
        </a>
      </div>
    )
  }

  return children
}

export default TenantGate