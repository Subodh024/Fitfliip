import axios, { AxiosResponse } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Types
export interface User {
  userId: number
  name: string
  email: string
  avatarUrl?: string
  photoUrl?: string
  createdAt: string
}

export interface UserRegistrationRequest {
  name: string
  email: string
  password: string
}

export interface UserRegistrationResponse {
  userId: number
  avatarUrl: string | null
  message: string
}

export interface LoginRequest {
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
  register: (data: UserRegistrationRequest): Promise<AxiosResponse<JwtAuthResponse>> =>
    api.post('/auth/register', data),
  
  login: (data: LoginRequest): Promise<AxiosResponse<JwtAuthResponse>> =>
    api.post('/auth/login', data),
  
  getUser: (userId: number): Promise<AxiosResponse<User>> =>
    api.get(`/user/${userId}`),
}
