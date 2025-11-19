import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

// Use localhost with the Android emulator port or your actual backend URL
const API_BASE_URL = 'http://10.0.2.2:8080/api' // Android emulator uses 10.0.2.2 to access host machine

// Get CDN configuration from environment or use default
const USE_CDN = process.env.USE_CDN === 'true' || false
const CDN_URL = process.env.CDN_URL || ''

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['auth_token', 'user'])
      // Navigation would be handled by the AuthContext
    }
    return Promise.reject(error)
  }
)

/**
 * Utility function to handle CDN URLs for static assets
 * If CDN is enabled, it will transform URLs to use the CDN
 * @param url The original URL from the backend
 * @returns The URL to use (either original or CDN version)
 */
export const getAssetUrl = (url: string): string => {
  if (!url || !USE_CDN || !CDN_URL) return url
  
  // If the URL is already a full URL (starts with http:// or https://)
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  
  // Ensure path starts with a slash
  const path = url.startsWith('/') ? url : `/${url}`
  
  // Return the CDN URL with the path
  return `${CDN_URL}${path}`
}

// Types
export interface User {
  userId: number
  name: string
  email: string
  avatarUrl?: string
  photoUrl?: string
  createdAt: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface UserRegistrationRequest {
  name: string
  email: string
  password: string
}

export interface JwtAuthResponse {
  token: string
  userId: number
  email: string
  name: string
  photoUrl?: string
}

// API Functions
export const userApi = {
  register: async (data: UserRegistrationRequest): Promise<JwtAuthResponse> => {
    try {
      const response = await api.post('/auth/register', data)
      return response.data
    } catch (error) {
      console.error('Registration error:', error)
      throw error
    }
  },
  
  login: async (data: LoginRequest): Promise<JwtAuthResponse> => {
    try {
      const response = await api.post('/auth/login', data)
      return response.data
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  },
  
  getUser: async (userId: number): Promise<User> => {
    try {
      const response = await api.get(`/user/${userId}`)
      
      // Process user data if needed (e.g., transform avatar URL for CDN)
      const userData = response.data
      if (userData && userData.photoUrl) {
        userData.photoUrl = getAssetUrl(userData.photoUrl)
      }
      if (userData && userData.avatarUrl) {
        userData.avatarUrl = getAssetUrl(userData.avatarUrl)
      }
      
      return userData
    } catch (error) {
      console.error(`Error fetching user ${userId}:`, error)
      throw error
    }
  },
}

// Export catalog API for use in SwipeScreen
export interface ClothingItem {
  id: number
  brandId: number
  name: string
  description?: string
  assetUrl: string
  price: number
  sizes: string
  fabric?: string
  stockQuantity: number
  category?: string
  color?: string
  createdAt: string
  isActive: boolean
}

export const catalogApi = {
  getCatalog: async (page: number = 0, size: number = 20): Promise<{ data: { content: ClothingItem[]; totalElements: number; totalPages: number } }> => {
    try {
      const response = await api.get(`/vton/clothing?page=${page}&size=${size}`)
      
      // Process clothing items to use CDN URLs if enabled
      const data = response.data;
      if (data && data.content) {
        data.content = data.content.map((item: ClothingItem) => ({
          ...item,
          assetUrl: getAssetUrl(item.assetUrl)
        }));
      }
      return { data };
    } catch (error) {
      console.error('Error fetching catalog:', error)
      throw error
    }
  },
  
  // Add additional catalog-related methods here
  getClothingItem: async (itemId: number): Promise<ClothingItem> => {
    try {
      const response = await api.get(`/vton/clothing/${itemId}`)
      
      // Process item to use CDN URL if enabled
      const item = response.data
      if (item && item.assetUrl) {
        item.assetUrl = getAssetUrl(item.assetUrl)
      }
      
      return item
    } catch (error) {
      console.error(`Error fetching clothing item ${itemId}:`, error)
      throw error
    }
  }
}