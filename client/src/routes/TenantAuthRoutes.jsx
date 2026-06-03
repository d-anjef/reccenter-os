import { Routes, Route } from 'react-router-dom'
import TenantLogin       from '../features/auth/pages/TenantLogin'
import TenantRegister    from '../features/auth/pages/TenantRegister'
import VerifyEmail       from '../features/auth/pages/VerifyEmail'
import ForgotPassword    from '../features/auth/pages/ForgotPassword'
import ResetPassword     from '../features/auth/pages/ResetPassword'
import ChangePassword    from '../features/auth/pages/ChangePassword'  

const TenantAuthRoutes = () => (
  <Routes>
    <Route path="login"           element={<TenantLogin />}    />
    <Route path="register"        element={<TenantRegister />} />
    <Route path="verify-email"    element={<VerifyEmail />}    />
    <Route path="forgot-password" element={<ForgotPassword />} />
    <Route path="reset-password"  element={<ResetPassword />}  />
    <Route path="change-password" element={<ChangePassword />} />  
  </Routes>
)

export default TenantAuthRoutes