import { Routes, Route, Navigate } from 'react-router-dom'
import AuthRoutes                  from './AuthRoutes'
import MemberRoutes                from './MemberRoutes'
import OwnerRoutes                 from './OwnerRoutes'
import StaffRoutes                 from './StaffRoutes'
import SuperAdminRoutes            from './SuperAdminRoutes'

const AppRoutes = () => (
  <Routes>
    <Route path="/auth/*"   element={<AuthRoutes />} />
    <Route path="/member/*" element={<MemberRoutes />} />
    <Route path="/owner/*"  element={<OwnerRoutes />} />
    <Route path="/staff/*"  element={<StaffRoutes />} />
    <Route path="/admin/*"  element={<SuperAdminRoutes />} />
    <Route path="/"         element={<Navigate to="/auth/login" replace />} />
    <Route path="*"         element={<Navigate to="/auth/login" replace />} />
  </Routes>
)

export default AppRoutes