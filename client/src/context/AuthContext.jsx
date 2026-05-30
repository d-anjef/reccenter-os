import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import axiosInstance from '../services/axiosInstance'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // ── Load user from token on mount ──────────────────────────────────────────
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

  const login = useCallback((userData, accessToken) => {
    localStorage.setItem('accessToken', accessToken)
    setUser(userData)
  }, [])

  const logout = useCallback(async () => {
    try {
      await axiosInstance.post('/auth/logout')
    } catch {
      // Continue logout even if API call fails
    } finally {
      localStorage.removeItem('accessToken')
      setUser(null)
    }
  }, [])

  const updateUser = useCallback((updatedData) => {
    setUser((prev) => ({ ...prev, ...updatedData }))
  }, [])

  const isAuthenticated = !!user
  const isRole          = (...roles) => roles.includes(user?.role)

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        isRole,
        login,
        logout,
        updateUser,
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