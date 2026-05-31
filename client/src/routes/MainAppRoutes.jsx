// client/src/routes/MainAppRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import AuthRoutes                  from './AuthRoutes'
import OwnerRoutes                 from './OwnerRoutes'
import SuperAdminRoutes            from './SuperAdminRoutes'
import PrivateRoute                from './PrivateRoute'

const MainAppRoutes = () => (
  <Routes>
    {/* Public auth routes — owner + superadmin */}
    <Route path="/auth/*" element={<AuthRoutes />} />

    {/* Protected routes */}
    <Route path="/owner/*"  element={<OwnerRoutes />} />
    <Route path="/admin/*"  element={<SuperAdminRoutes />} />

    {/* Default */}
    <Route path="/"  element={<Navigate to="/auth/login" replace />} />
    <Route path="*"  element={<Navigate to="/auth/login" replace />} />
  </Routes>
)

export default MainAppRoutes