// client/src/routes/AppRoutes.jsx

import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState }     from 'react'
import MainAppRoutes               from './MainAppRoutes'
import TenantAppRoutes             from './TenantAppRoutes'

const getHostType = () => {
  const host = window.location.hostname

  // localhost dev
  if (host === 'localhost' || host === '127.0.0.1') {
    // Check query param for dev testing
    // ?tenant=taukhel → simulate tenant
    const params = new URLSearchParams(window.location.search)
    if (params.get('tenant')) return 'tenant'
    return 'main'
  }

  // reccenteros.com or www.reccenteros.com → main app
  if (host === 'reccenteros.com' || host === 'www.reccenteros.com') {
    return 'main'
  }

  // *.reccenteros.com → tenant app
  if (host.endsWith('.reccenteros.com')) {
    return 'tenant'
  }

  // Custom domain (e.g. taukhelrecreation.com) → tenant app
  return 'tenant'
}

const AppRoutes = () => {
  const [hostType] = useState(() => getHostType())

  if (hostType === 'tenant') return <TenantAppRoutes />
  return <MainAppRoutes />
}

export default AppRoutes