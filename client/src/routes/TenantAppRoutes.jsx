import { Routes, Route, Navigate } from 'react-router-dom'
import TenantGate                from './TenantGate'
import TenantAuthRoutes          from './TenantAuthRoutes'
import MemberRoutes              from './MemberRoutes'
import StaffRoutes               from './StaffRoutes'
import TenantPublicLayout        from '../features/tenant/components/TenantPublicLayout'
import TenantLanding             from '../features/tenant/pages/TenantLanding'
import TenantStub                from '../features/tenant/pages/TenantStub'
import PublicConfirmationPage    from '../features/teamConfirmation/pages/PublicConfirmationPage'

const TenantAppRoutes = () => (
  <Routes>
    <Route path="/c/:shareToken" element={<PublicConfirmationPage />} />

    <Route path="*" element={
      <TenantGate>
        <Routes>
          <Route element={<TenantPublicLayout />}>
            <Route path="/" element={<TenantLanding />} />
            <Route path="/facilities" element={<TenantStub title="Browse Facilities" description="Coming soon." />} />
            <Route path="/plans" element={<TenantStub title="Membership Plans" description="Coming soon." />} />
            <Route path="/about" element={<TenantStub title="About Us" description="Coming soon." />} />
            <Route path="/contact" element={<TenantStub title="Contact Us" description="Coming soon." />} />
          </Route>

          <Route path="/tenant-auth/*" element={<TenantAuthRoutes />} />
          <Route path="/member/*"      element={<MemberRoutes />} />
          <Route path="/staff/*"       element={<StaffRoutes />} />

          <Route path="*" element={<Navigate to="/tenant-auth/login" replace />} />
        </Routes>
      </TenantGate>
    } />
  </Routes>
)

export default TenantAppRoutes