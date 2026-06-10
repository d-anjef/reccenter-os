// client/src/routes/AppRoutes.jsx

import MainAppRoutes   from './MainAppRoutes'
import TenantAppRoutes from './TenantAppRoutes'

const isTenantOnlyRoute = (path) => {
  return path.startsWith('/staff')
      || path.startsWith('/member')
      || path.startsWith('/tenant-auth') 
}

const isMainOnlyRoute = (path) => {
  return path.startsWith('/admin')
      || path.startsWith('/owner')
      || path.startsWith('/impersonate')
      || path.startsWith('/auth') 
}

const getHostType = () => {
  const host = window.location.hostname
  const port = window.location.port
  const path = window.location.pathname

  if (host !== 'localhost' && host !== '127.0.0.1') {
    // Main domains
    if (
      host === 'reccenteros.xyz'     ||
      host === 'www.reccenteros.xyz' ||
      host === 'app.reccenteros.xyz' ||
      host === 'reccenteros.com'     ||
      host === 'www.reccenteros.com'
    ) return 'main'

    // {slug}.app.reccenteros.xyz → tenant
    if (host.endsWith('.app.reccenteros.xyz')) return 'tenant'

    return 'tenant'
  }

  if (port === '3001') return 'main'
  if (isMainOnlyRoute(path)) return 'main'
  if (isTenantOnlyRoute(path)) return 'tenant'

  const params    = new URLSearchParams(window.location.search)
  const fromQuery = params.get('tenant')
  if (fromQuery) {
    sessionStorage.setItem('tenantSlug', fromQuery)
    localStorage .setItem('tenantSlug', fromQuery)
    return 'tenant'
  }

  if (sessionStorage.getItem('tenantSlug') || localStorage.getItem('tenantSlug')) {
    return 'tenant'
  }

  return 'main'
}

const AppRoutes = () => {
  const hostType = getHostType()
  if (hostType === 'tenant') return <TenantAppRoutes />
  return <MainAppRoutes />
}

export default AppRoutes;