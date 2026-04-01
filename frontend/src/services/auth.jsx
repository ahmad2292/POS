import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(false)
  }, [])

  const loginSuperAdmin = async (email, password) => {
    try {
      const response = await api.post('/api/v1/auth/super-admin/login', { email, password })
      const { token, user: userData } = response.data
      
      localStorage.setItem('token', token)
      
      setUser(userData)
      
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Login failed' }
    }
  }

  const loginOrganizationOwner = async (email, password) => {
    try {
      const response = await api.post('/api/v1/auth/organization-owner/login', { email, password })
      const { token, user: userData } = response.data
      
      localStorage.setItem('token', token)
      
      setUser(userData)
      
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Login failed' }
    }
  }

  const loginOrganizationStaff = async (email, password, organizationId) => {
    try {
      const response = await api.post('/api/v1/auth/organization-staff/login', { 
        email, 
        password, 
        organizationId 
      })
      const { token, user: userData } = response.data
      
      localStorage.setItem('token', token)
      
      setUser(userData)
      
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Login failed' }
    }
  }

  const signup = async (data) => {
    try {
      const response = await api.post('/api/v1/saas/signup', data)
      const { token, user: userData } = response.data
      
      localStorage.setItem('token', token)
      
      setUser(userData)
      
      return { success: true }
    } catch (error) {
      return { success: false, error: error.response?.data?.error || 'Signup failed' }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  const value = {
    user,
    loginSuperAdmin,
    loginOrganizationOwner,
    loginOrganizationStaff,
    signup,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}