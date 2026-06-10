// client/src/context/AuthContext.jsx

import {
  createContext, useContext,
  useState, useEffect, useCallback,
} from 'react'
import axiosInstance from '../services/axiosInstance'

const AuthContext = createContext(null)
const GRACE_DAYS  = 3

// ─── Helpers ─────────────────────────────────────────────────

const extractTenantSlug = (user) => {
  return user?.centerSlug
      ?? user?.center?.slug
      ?? user?.tenantSlug
      ?? null
}

const persistTenant = (user) => {
  const slug = extractTenantSlug(user)
  if (slug) {
    sessionStorage.setItem('tenantSlug', slug)
    localStorage .setItem('tenantSlug', slug)
  }
}

// ─── Provider ────────────────────────────────────────────────

export const AuthProvider = ({ children }) => {
  const [user,      setUser]      = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Init: load user on mount ──
useEffect(() => {
  const initAuth = async () => {
    const token = localStorage.getItem('accessToken')
    const cached = localStorage.getItem('user')

    if (!token) {
      setIsLoading(false)
      return
    }

    axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`

    if (cached) {
      try { setUser(JSON.parse(cached)) } catch (e) { console.error(e) }
    }

    try {
      const res = await axiosInstance.get('/users/me')
      const freshUser = res.data?.data
      if (freshUser?._id) {
        setUser(freshUser)
        localStorage.setItem('user', JSON.stringify(freshUser))
      }
    } catch (err) {
      const status = err.response?.status
      
      // If 401: Unauthorized (Token dead)
      if (status === 401) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        setUser(null)
      } 
      
      // If 403: Forbidden (Needs password change)
      // DO NOT set user to null. The user is technically logged in, 
      // they just have restricted access.
      else if (status === 403) {
        console.log('⚠️ First login detected - preserving state for password change')
        // Try to recover user from error response if backend sent it
        const userFromError = err.response?.data?.data
        if (userFromError) {
          setUser(userFromError)
        }
      }
    } finally {
      setIsLoading(false)
    }
  }
  initAuth()
}, [])

  // ── Login ──
  const login = useCallback((userData, accessToken) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('user', JSON.stringify(userData))
    axiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`
    persistTenant(userData)
    setUser(userData)
  }, [])

  // ── Logout ──

  const logout = useCallback(async () => {
    const userRole   = user?.role
    const tenantSlug = sessionStorage.getItem('tenantSlug')
                    ?? localStorage.getItem('tenantSlug')
                    ?? extractTenantSlug(user)

    try {
      await axiosInstance.post('/auth/logout')
    } catch { /* ignore */ }
    finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
      delete axiosInstance.defaults.headers.common.Authorization
      setUser(null)

      if (userRole === 'staff' || userRole === 'member') {
        // Staff and Members keep their tenant context intact
        if (tenantSlug) {
          sessionStorage.setItem('tenantSlug', tenantSlug)
          localStorage.setItem('tenantSlug', tenantSlug)
        }
        
        const target = tenantSlug ? `/?tenant=${tenantSlug}` : '/'
        window.location.href = target
      } else {
        // Super Admins and Owners must COMPLETELY wipe out tenant context on logout
        sessionStorage.removeItem('tenantSlug')
        localStorage.removeItem('tenantSlug')

        // Detect if we are running in local development or production
        const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        
        // Force them directly onto the main application domains
        if (isLocal) {
          window.location.href = 'http://localhost:3001/'
        } else {
          window.location.href = 'https://reccenteros.xyz/'
        }
      }
    }
  }, [user])

  // ── Update user (partial) ──
  const updateUser = useCallback((updatedData) => {
    setUser((prev) => {
      const next = { ...prev, ...updatedData }
      localStorage.setItem('user', JSON.stringify(next))
      persistTenant(next)
      return next
    })
  }, [])

  // ── Refresh user from server ──
  const refreshUser = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/users/me')
      const freshUser = res.data?.data ?? res.data?.user ?? res.data

      if (freshUser && freshUser._id) {
        setUser(freshUser)
        localStorage.setItem('user', JSON.stringify(freshUser))
        persistTenant(freshUser)
        return freshUser
      }
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        delete axiosInstance.defaults.headers.common.Authorization
        setUser(null)
      }
      console.error('[Auth] refreshUser failed:', err.message)
    }
    return null
  }, [])

  // ── Mark password changed ──
  const markPasswordChanged = useCallback(() => {
    setUser((prev) => {
      const next = { ...prev, isFirstLogin: false }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }, [])

  // ── Computed ──
  const isAuthenticated = !!user
  const isRole          = (...roles) => roles.includes(user?.role)

  const showFirstLoginBanner    = user?.isFirstLogin === true
  const firstLoginBannerMessage =
    `Please change your password within ${GRACE_DAYS} days. ` +
    `Use a strong password to keep your account secure.`

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        isRole,
        showFirstLoginBanner,
        firstLoginBannerMessage,
        login,
        logout,
        updateUser,
        refreshUser,
        markPasswordChanged,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}