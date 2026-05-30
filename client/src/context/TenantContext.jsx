import { createContext, useContext, useState, useEffect } from 'react'
import axiosInstance from '../services/axiosInstance'

const TenantContext = createContext(null)

export const TenantProvider = ({ children }) => {
  const [center, setCenter]     = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchCenter = async () => {
      try {
        const response = await axiosInstance.get('/centers/current')
        setCenter(response.data.data)
      } catch {
        // Center not found — might be super admin or unauthenticated
        setCenter(null)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCenter()
  }, [])

  return (
    <TenantContext.Provider value={{ center, isLoading, setCenter }}>
      {children}
    </TenantContext.Provider>
  )
}

export const useTenant = () => {
  const context = useContext(TenantContext)
  if (!context) throw new Error('useTenant must be used inside TenantProvider')
  return context
}