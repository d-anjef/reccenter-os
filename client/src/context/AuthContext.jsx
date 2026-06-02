// client/src/context/AuthContext.jsx

import {
  createContext, useContext,
  useState, useEffect, useCallback,
} from 'react'
import axiosInstance from '../services/axiosInstance'

const AuthContext = createContext(null)

const FIRST_LOGIN_GRACE_DAYS = 3

export const AuthProvider = ({ children }) => {
  const [user,      setUser]      = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Load user on mount from stored token ────────────────────────────────────
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken')

  //No token → skip /me entirely (don't fire 401)
      if (!token) {
        setIsLoading(false)
        return
      }

      //  Attach token to axios defaults BEFORE first request
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`

      //  Try cached user first for instant UI, then refresh from server
      const cached = localStorage.getItem('user')
      if (cached) {
        try { setUser(JSON.parse(cached)) } catch { /* ignore */ }
      }

      try {
        const response = await axiosInstance.get('/users/me')
        const freshUser = response.data.data
        setUser(freshUser)
        localStorage.setItem('user', JSON.stringify(freshUser))
      } catch (err) {
        // Token invalid → clear everything silently
        if (err.response?.status === 401) {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('user')
          delete axiosInstance.defaults.headers.common.Authorization
          setUser(null)
        }
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  // ── Login ───────────────────────────────────────────────────────────────────
  const login = useCallback((userData, accessToken) => {
    localStorage.setItem('accessToken', accessToken)
    localStorage.setItem('user', JSON.stringify(userData))
    // ✅ Set axios default header immediately
    axiosInstance.defaults.headers.common.Authorization = `Bearer ${accessToken}`
    setUser(userData)
  }, [])

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await axiosInstance.post('/auth/logout')
    } catch {
      // continue logout even if request fails
    } finally {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('user')
      delete axiosInstance.defaults.headers.common.Authorization
      setUser(null)
    }
  }, [])

  // ── Update user (partial) ───────────────────────────────────────────────────
  const updateUser = useCallback((updatedData) => {
    setUser((prev) => {
      const next = { ...prev, ...updatedData }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }, [])

  // ── Mark password changed ───────────────────────────────────────────────────
  const markPasswordChanged = useCallback(() => {
    setUser((prev) => {
      const next = { ...prev, isFirstLogin: false }
      localStorage.setItem('user', JSON.stringify(next))
      return next
    })
  }, [])

  // ── Computed ────────────────────────────────────────────────────────────────
  const isAuthenticated = !!user
  const isRole          = (...roles) => roles.includes(user?.role)

  const showFirstLoginBanner   = user?.isFirstLogin === true
  const firstLoginBannerMessage =
    `Please change your password within ${FIRST_LOGIN_GRACE_DAYS} days. ` +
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
        markPasswordChanged,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}