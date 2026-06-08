// client/src/routes/MainAppRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import AuthRoutes                  from './AuthRoutes'
import OwnerRoutes                 from './OwnerRoutes'
import SuperAdminRoutes            from './SuperAdminRoutes'
import ImpersonatePage             from '../features/superadmin/pages/ImpersonatePage'

const MainAppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/auth/*"       element={<AuthRoutes />} />

    {/* Impersonate — public route, token comes via URL param */}
    <Route path="/impersonate"  element={<ImpersonatePage />} />

    {/* Protected */}
    <Route path="/owner/*"      element={<OwnerRoutes />} />
    <Route path="/admin/*"      element={<SuperAdminRoutes />} />

    {/* Default */}
    <Route path="/"             element={<Navigate to="/auth/login" replace />} />
    <Route path="*"             element={<Navigate to="/auth/login" replace />} />
  </Routes>
)

export default MainAppRoutes