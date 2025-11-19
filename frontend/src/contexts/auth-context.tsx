import React, { createContext, useContext, useEffect, useState } from 'react'
import { User, userApi, JwtAuthResponse } from '@/lib/api/userApi'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
  ensureUserRegistered: (name: string, email: string, password: string) => Promise<number>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing auth token and user data
    const token = localStorage.getItem('auth_token')
    const userData = localStorage.getItem('user')
    
    if (token && userData) {
      try {
        setUser(JSON.parse(userData))
      } catch (error) {
        console.error('Error parsing user data:', error)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('user')
      }
    }
    
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      // Call the real login API endpoint
      const response = await userApi.login({ email, password })
      const authResponse = response.data
      
      // Create user object from JWT auth response
      const loggedInUser: User = {
        userId: authResponse.userId,
        name: authResponse.name,
        email: authResponse.email,
        photoUrl: authResponse.photoUrl,
        avatarUrl: authResponse.photoUrl, // Map photoUrl to avatarUrl for compatibility
        createdAt: new Date().toISOString(),
      }
      
      localStorage.setItem('auth_token', authResponse.token)
      localStorage.setItem('user', JSON.stringify(loggedInUser))
      setUser(loggedInUser)
    } catch (error) {
      console.error('Login failed:', error)
      throw new Error('Login failed')
    }
  }

  const register = async (name: string, email: string, password: string) => {
    try {
      // Call the actual register API
      const response = await userApi.register({ name, email, password })
      const authResponse = response.data
      
      // Create user object from JWT auth response
      const newUser: User = {
        userId: authResponse.userId,
        name: authResponse.name,
        email: authResponse.email,
        photoUrl: authResponse.photoUrl,
        avatarUrl: authResponse.photoUrl, // Map photoUrl to avatarUrl for compatibility
        createdAt: new Date().toISOString(),
      }
      
      localStorage.setItem('auth_token', authResponse.token)
      localStorage.setItem('user', JSON.stringify(newUser))
      setUser(newUser)
    } catch (error) {
      console.error('Registration failed:', error)
      throw new Error('Registration failed')
    }
  }

  const ensureUserRegistered = async (name: string, email: string, password: string): Promise<number> => {
    try {
      // If user is already logged in, return their userId
      if (user) {
        return user.userId
      }

      // Try to register a new user
      const response = await userApi.register({ name, email, password })
      const authResponse = response.data
      
      // Create user object from JWT auth response
      const newUser: User = {
        userId: authResponse.userId,
        name: authResponse.name,
        email: authResponse.email,
        photoUrl: authResponse.photoUrl,
        avatarUrl: authResponse.photoUrl, // Map photoUrl to avatarUrl for compatibility
        createdAt: new Date().toISOString(),
      }
      
      localStorage.setItem('auth_token', authResponse.token)
      localStorage.setItem('user', JSON.stringify(newUser))
      setUser(newUser)
      
      return authResponse.userId
    } catch (error: any) {
      // If registration fails, try to login instead
      if (error.response?.status === 400) {
        try {
          // Try to login with the same credentials
          const loginResponse = await userApi.login({ email, password })
          const authResponse = loginResponse.data
          
          // Create user object from JWT auth response
          const existingUser: User = {
            userId: authResponse.userId,
            name: authResponse.name,
            email: authResponse.email,
            photoUrl: authResponse.photoUrl,
            avatarUrl: authResponse.photoUrl, // Map photoUrl to avatarUrl for compatibility
            createdAt: new Date().toISOString(),
          }
          
          localStorage.setItem('auth_token', authResponse.token)
          localStorage.setItem('user', JSON.stringify(existingUser))
          setUser(existingUser)
          
          return authResponse.userId
        } catch (loginError) {
          console.error('Login after registration failed:', loginError)
          throw new Error('Authentication failed')
        }
      }
      throw new Error('Registration failed')
    }
  }

  const logout = () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const updateUser = (updatedUser: User) => {
    localStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
  }

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateUser,
    ensureUserRegistered,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
