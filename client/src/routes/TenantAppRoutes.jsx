// client/src/routes/TenantAppRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import TenantGate          from './TenantGate'
import TenantAuthRoutes    from './TenantAuthRoutes'
import MemberRoutes        from './MemberRoutes'
import StaffRoutes         from './StaffRoutes'
import TenantPublicLayout  from '../features/tenant/components/TenantPublicLayout'
import TenantLanding       from '../features/tenant/pages/TenantLanding'
import TenantStub          from '../features/tenant/pages/TenantStub'

const TenantAppRoutes = () => (
  <TenantGate>
    <Routes>

      {/* Public pages with navbar and footer */}
      <Route element={<TenantPublicLayout />}>
        <Route path="/" element={<TenantLanding />} />

        <Route path="/facilities" element={
          <TenantStub
            title="Browse Facilities"
            description="A detailed view of every facility, with photos, amenities, and pricing. Available shortly."
          />
        } />

        <Route path="/facilities/:id" element={
          <TenantStub
            title="Facility Details"
            description="Full facility information page coming soon."
          />
        } />

        <Route path="/plans" element={
          <TenantStub
            title="Membership Plans"
            description="Compare all plans side by side. Available shortly."
          />
        } />

        <Route path="/about" element={
          <TenantStub
            title="About Us"
            description="Learn more about our center, our mission, and the team behind it."
          />
        } />

        <Route path="/contact" element={
          <TenantStub
            title="Contact Us"
            description="Get in touch with our team. Detailed contact page coming soon."
          />
        } />
      </Route>

      {/* Authentication */}
      <Route path="/auth/*" element={<TenantAuthRoutes />} />

      {/* Protected dashboards */}
      <Route path="/member/*" element={<MemberRoutes />} />
      <Route path="/staff/*"  element={<StaffRoutes />}  />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  </TenantGate>
)

export default TenantAppRoutes