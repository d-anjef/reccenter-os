// client/src/context/AuthContext.jsx

import {
  createContext, useContext,
  useState, useEffect, useCallback,
} from 'react'
import axiosInstance from '../services/axiosInstance'

const AuthContext = createContext(null)

// ─── First login banner — days until forced change ────────────────────────────
const FIRST_LOGIN_GRACE_DAYS = 3

export const AuthProvider = ({ children }) => {
  const [user, setUser]           = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Load user on mount from stored token ────────────────────────────────────
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const response = await axiosInstance.get('/users/me')
        setUser(response.data.data)
      } catch {
        localStorage.removeItem('accessToken')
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
  setUser(userData)
}, [])

const logout = useCallback(async () => {
  try {
    await axiosInstance.post('/auth/logout')
  } catch {
    // continue
  } finally {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('user')
    setUser(null)
  }
}, [])
  // ── Update user (partial) ───────────────────────────────────────────────────
  const updateUser = useCallback((updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }))
  }, [])

  // ── Mark password changed (clears first login state) ───────────────────────
  const markPasswordChanged = useCallback(() => {
    setUser((prev) => ({ ...prev, isFirstLogin: false }))
  }, [])

  // ── Computed values ─────────────────────────────────────────────────────────
  const isAuthenticated = !!user
  const isRole          = (...roles) => roles.includes(user?.role)

  // First login banner — show if isFirstLogin is true
  // We show a warning banner, NOT a hard block (per your Q3 answer)
  const showFirstLoginBanner = user?.isFirstLogin === true

  // Days remaining message for banner
  const firstLoginBannerMessage =
    'Please change your password within ' +
    FIRST_LOGIN_GRACE_DAYS +
    ' days. Use a strong password to keep your account secure.'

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