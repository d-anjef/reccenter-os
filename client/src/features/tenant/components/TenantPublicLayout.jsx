// client/src/features/tenant/components/TenantPublicLayout.jsx
// Wrapper for all public-facing tenant pages
// Provides navbar, content area, and footer

import { Outlet } from 'react-router-dom'
import TenantNavbar from './TenantNavbar'
import TenantFooter from './TenantFooter'
import '../tenant.public.styles.css'

const TenantPublicLayout = () => {
  return (
    <div className="tp-root">
      <TenantNavbar />
      <main>
        <Outlet />
      </main>
      <TenantFooter />
    </div>
  )
}

export default TenantPublicLayout