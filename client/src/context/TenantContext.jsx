// client/src/context/TenantContext.jsx

import { createContext, useContext, useState, useEffect } from 'react'
import axiosInstance from '../services/axiosInstance'

const TenantContext = createContext(null)

// ─── Helper: resolve slug from current hostname ───────────────────────────────

const resolveSlug = () => {
  const host = window.location.hostname

  if (host === 'localhost' || host === '127.0.0.1') {
    const params      = new URLSearchParams(window.location.search)
    const fromQuery   = params.get('tenant')
    const fromStorage = sessionStorage.getItem('tenantSlug')

    //  Persist if found in query
    if (fromQuery) {
      sessionStorage.setItem('tenantSlug', fromQuery)
      return fromQuery
    }

    return fromStorage ?? null
  }

  if (host.endsWith('.reccenteros.com')) {
    const slug = host.replace('.reccenteros.com', '')
    if (slug === 'www' || slug === 'app') return null
    return slug
  }

  return null
}
const isMainDomain = () => {
  const host = window.location.hostname
  return (
    host === 'reccenteros.com'    ||
    host === 'www.reccenteros.com' ||
    host === 'localhost'           ||
    host === '127.0.0.1'
  )
}

export const TenantProvider = ({ children }) => {
  const [tenant, setTenant]       = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError]         = useState(null)

  useEffect(() => {
    const loadTenant = async () => {
      // Main domain — no tenant needed
      if (isMainDomain()) {
        const params = new URLSearchParams(window.location.search)
        const devTenant = params.get('tenant')
        if (!devTenant) {
          setIsLoading(false)
          return
        }
      }

      const slug = resolveSlug()

      try {
        let response

        if (slug) {
          // Fetch by slug
          response = await axiosInstance.get('/centers/public/' + slug)
        } else {
          // Custom domain — send host as header, server resolves
          response = await axiosInstance.get('/centers/public/resolve', {
            headers: { 'X-Custom-Domain': window.location.hostname },
          })
        }

        setTenant(response.data.data)
      } catch (err) {
        setError(err.response?.data?.message ?? 'Center not found')
        setTenant(null)
      } finally {
        setIsLoading(false)
      }
    }

    loadTenant()
  }, [])

  // Inject tenant branding into CSS variables
  useEffect(() => {
    if (!tenant?.branding) return

    const root = document.documentElement
    if (tenant.branding.primaryColor) {
      root.style.setProperty('--color-tenant-primary', tenant.branding.primaryColor)
    }
    if (tenant.branding.accentColor) {
      root.style.setProperty('--color-tenant-accent', tenant.branding.accentColor)
    }

    // Update page title
    if (tenant.name) {
      document.title = tenant.name
    }

    // Update favicon
    if (tenant.branding.favicon) {
      const link = document.querySelector("link[rel~='icon']") || document.createElement('link')
      link.rel  = 'icon'
      link.href = tenant.branding.favicon
      document.head.appendChild(link)
    }
  }, [tenant])

  // Inject GA4 + Meta Pixel if configured
  useEffect(() => {
    if (!tenant?.branding) return

    // GA4
    if (tenant.branding.ga4Id) {
      injectGA4(tenant.branding.ga4Id)
    }

    // Meta Pixel
    if (tenant.branding.metaPixelId) {
      injectMetaPixel(tenant.branding.metaPixelId)
    }
  }, [tenant])

  const isTenantDomain = !isMainDomain() || !!resolveSlug()

  return (
    <TenantContext.Provider
      value={{
        tenant,
        isLoading,
        error,
        isTenantDomain,
        slug          : tenant?.slug ?? resolveSlug(),
        centerName    : tenant?.name ?? '',
        primaryColor  : tenant?.branding?.primaryColor ?? '#0f766e',
        logo          : tenant?.branding?.logo ?? null,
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

// ─── Analytics Injectors ──────────────────────────────────────────────────────

const injectGA4 = (ga4Id) => {
  if (document.getElementById('ga4-script')) return

  const script1 = document.createElement('script')
  script1.id    = 'ga4-script'
  script1.async = true
  script1.src   = 'https://www.googletagmanager.com/gtag/js?id=' + ga4Id
  document.head.appendChild(script1)

  const script2 = document.createElement('script')
  script2.innerHTML =
    'window.dataLayer = window.dataLayer || [];' +
    'function gtag(){dataLayer.push(arguments);}' +
    'gtag("js", new Date());' +
    'gtag("config", "' + ga4Id + '");'
  document.head.appendChild(script2)
}

const injectMetaPixel = (pixelId) => {
  if (document.getElementById('meta-pixel-script')) return

  const script = document.createElement('script')
  script.id    = 'meta-pixel-script'
  script.innerHTML =
    '!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){' +
    'n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};' +
    'if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";' +
    'n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;' +
    's=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}' +
    '(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");' +
    'fbq("init","' + pixelId + '");fbq("track","PageView");'
  document.head.appendChild(script)
}