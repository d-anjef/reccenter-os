// client/src/routes/TenantAppRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import TenantGate                  from './TenantGate'
import TenantAuthRoutes            from './TenantAuthRoutes'
import MemberRoutes                from './MemberRoutes'
import StaffRoutes                 from './StaffRoutes'

const TenantAppRoutes = () => (
  <TenantGate>
    <Routes>
      <Route path="/auth/*"   element={<TenantAuthRoutes />} />
      <Route path="/member/*" element={<MemberRoutes />}     />
      <Route path="/staff/*"  element={<StaffRoutes />}      />
      <Route path="/"         element={<Navigate to="/auth/login" replace />} />
      <Route path="*"         element={<Navigate to="/auth/login" replace />} />
    </Routes>
  </TenantGate>
)

export default TenantAppRoutes