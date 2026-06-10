import { createContext, useContext, useState, useEffect } from 'react'
import axiosInstance from '../services/axiosInstance'

const TenantContext = createContext(null)

const SKIP_FETCH_PATHS = ['/staff', '/owner', '/member', '/admin', '/auth']

const resolveSlug = () => {
  const host = window.location.hostname

  // Localhost dev
  if (host === 'localhost' || host === '127.0.0.1') {
    const params      = new URLSearchParams(window.location.search)
    const fromQuery   = params.get('tenant')
    const fromSession = sessionStorage.getItem('tenantSlug')
    const fromLocal   = localStorage.getItem('tenantSlug')

    if (fromQuery) {
      sessionStorage.setItem('tenantSlug', fromQuery)
      localStorage .setItem('tenantSlug', fromQuery)
      return fromQuery
    }

    return fromSession ?? fromLocal ?? null
  }

  // Production — support both .xyz and .com
  if (host.endsWith('.reccenteros.xyz') || host.endsWith('.reccenteros.com')) {
    const slug = host
      .replace('.reccenteros.xyz', '')
      .replace('.reccenteros.com', '')

    // These are NOT tenants — they're main app
    if (slug === 'www' || slug === 'app') return null
    return slug
  }

  return null
}

const isMainDomain = () => {
  const host = window.location.hostname
  return (
    host === 'reccenteros.xyz'      ||
    host === 'www.reccenteros.xyz'  ||
    host === 'app.reccenteros.xyz'  ||
    host === 'reccenteros.com'      ||
    host === 'www.reccenteros.com'  ||
    host === 'app.reccenteros.com'  ||
    host === 'localhost'            ||
    host === '127.0.0.1'
  )
}

const shouldSkipFetch = () => {
  const path = window.location.pathname
  return SKIP_FETCH_PATHS.some((p) => path.startsWith(p))
}

export const TenantProvider = ({ children }) => {
  const [tenant,    setTenant]    = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error,     setError]     = useState(null)

  useEffect(() => {
    const loadTenant = async () => {
      const slug = resolveSlug()
      const path = window.location.pathname

      if (shouldSkipFetch()) {
        setIsLoading(false)
        return
      }

      if (path.startsWith('/tenant-auth')) {
        if (!slug) {
          setIsLoading(false)
          return
        }
      } else if (!slug && isMainDomain()) {
        setIsLoading(false)
        return
      }

      if (!slug) {
        setIsLoading(false)
        return
      }

      try {
        const response = await axiosInstance.get(`/centers/public/${slug}`)
        const data = response.data?.data ?? response.data
        setTenant(data)
      } catch (err) {
        setError(err.response?.data?.message ?? 'Center not found')
        setTenant(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadTenant()
  }, [])

  useEffect(() => {
    if (!tenant?.branding) return
    const root = document.documentElement
    if (tenant.branding.primaryColor) root.style.setProperty('--color-tenant-primary', tenant.branding.primaryColor)
    if (tenant.branding.accentColor)  root.style.setProperty('--color-tenant-accent',  tenant.branding.accentColor)
    if (tenant.name) document.title = tenant.name
  }, [tenant])

  return (
    <TenantContext.Provider
      value={{
        tenant,
        isLoading,
        error,
        isTenantDomain: !isMainDomain() || !!resolveSlug(),
        slug         : tenant?.slug ?? resolveSlug(),
        centerName   : tenant?.name ?? '',
        primaryColor : tenant?.branding?.primaryColor ?? '#0a0a0a',
        logo         : tenant?.branding?.logo ?? null,
      }}
    >
      {children}
    </TenantContext.Provider>
  )
}

export const useTenant = () => {
  const context = useContext(TenantContext)
  if (!context) throw new Error('useTenant must be used inside TenantProvider')
  return context
}