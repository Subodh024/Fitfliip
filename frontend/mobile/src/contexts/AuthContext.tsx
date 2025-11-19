import React, { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { User, userApi, JwtAuthResponse } from '../lib/api'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for existing auth token and user data
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('auth_token')
        const userData = await AsyncStorage.getItem('user')
        
        if (token && userData) {
          setUser(JSON.parse(userData))
        }
      } catch (error) {
        console.error('Error checking auth:', error)
        await AsyncStorage.multiRemove(['auth_token', 'user'])
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      // Call the real login API endpoint
      const authResponse = await userApi.login({ email, password })
      
      // Create user object from JWT auth response
      const loggedInUser: User = {
        userId: authResponse.userId,
        name: authResponse.name,
        email: authResponse.email,
        photoUrl: authResponse.photoUrl,
        avatarUrl: authResponse.photoUrl, // Map photoUrl to avatarUrl for compatibility
        createdAt: new Date().toISOString(),
      }
      
      await AsyncStorage.multiSet([
        ['auth_token', authResponse.token],
        ['user', JSON.stringify(loggedInUser)],
      ])
      setUser(loggedInUser)
    } catch (error) {
      console.error('Login failed:', error)
      throw new Error('Login failed')
    }
  }

  const register = async (name: string, email: string, password: string) => {
    try {
      // Call the actual register API
      const authResponse = await userApi.register({ name, email, password })
      
      // Create user object from JWT auth response
      const newUser: User = {
        userId: authResponse.userId,
        name: authResponse.name,
        email: authResponse.email,
        photoUrl: authResponse.photoUrl,
        avatarUrl: authResponse.photoUrl, // Map photoUrl to avatarUrl for compatibility
        createdAt: new Date().toISOString(),
      }
      
      await AsyncStorage.multiSet([
        ['auth_token', authResponse.token],
        ['user', JSON.stringify(newUser)],
      ])
      setUser(newUser)
    } catch (error) {
      console.error('Registration failed:', error)
      throw new Error('Registration failed')
    }
  }

  const logout = async () => {
    await AsyncStorage.multiRemove(['auth_token', 'user'])
    setUser(null)
  }

  const updateUser = async (updatedUser: User) => {
    await AsyncStorage.setItem('user', JSON.stringify(updatedUser))
    setUser(updatedUser)
  }

  const value = {
    user,
    isLoading,
    login,
    register,
    logout,
    updateUser,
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
