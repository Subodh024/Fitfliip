import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: number
  email: string
  name: string
  photoUrl?: string
}

interface AuthState {
  user: User | null
  setUser: (user: User | null) => void
  initializeAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => set({ user }),
      initializeAuth: () => {
        // Initialize with a default user for demo purposes
        const defaultUser: User = {
          id: 1,
          email: 'demo@fitflip.com',
          name: 'Demo User'
        }
        set({ user: defaultUser })
      }
    }),
    {
      name: 'fitflip-auth-storage'
    }
  )
)











