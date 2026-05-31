// client/src/routes/AuthRoutes.jsx

import { Routes, Route } from 'react-router-dom'
import Login             from '../features/auth/pages/Login'
import Register          from '../features/auth/pages/Register'
import VerifyEmail       from '../features/auth/pages/VerifyEmail'
import ForgotPassword    from '../features/auth/pages/ForgotPassword'
import ResetPassword     from '../features/auth/pages/ResetPassword'
import OAuthSuccess      from '../features/auth/pages/OAuthSuccess'

const AuthRoutes = () => (
  <Routes>
    <Route path="login"           element={<Login />}          />
    <Route path="register"        element={<Register />}       />
    <Route path="verify-email"    element={<VerifyEmail />}    />
    <Route path="forgot-password" element={<ForgotPassword />} />
    <Route path="reset-password"  element={<ResetPassword />}  />
    <Route path="oauth-success"   element={<OAuthSuccess />}   />
  </Routes>
)

export default AuthRoutes