import { api } from './userApi'

// Types
export interface SwipeRequest {
  userId: number
  clothingId: number
  action: 'LIKE' | 'DISLIKE' | 'SUPER_LIKE'
}

export interface SwipeResponse {
  userId: number
  clothingId: number
  action: 'LIKE' | 'DISLIKE' | 'SUPER_LIKE'
  tryOnUrl?: string
  message: string
}

export interface SwipeHistory {
  id: number
  userId: number
  clothingId: number
  action: 'LIKE' | 'DISLIKE' | 'SUPER_LIKE'
  timestamp: string
  tryOnUrl?: string
}

// API Functions
export const swipeApi = {
  swipe: (data: SwipeRequest): Promise<{ data: SwipeResponse }> =>
    api.post('/swipe', data),
  
  getSwipeHistory: (userId: number): Promise<{ data: SwipeHistory[] }> =>
    api.get(`/swipe/history/${userId}`),
  
  getLikedItems: (userId: number): Promise<{ data: SwipeHistory[] }> =>
    api.get(`/swipe/liked/${userId}`),

  getDislikedItems: (userId: number): Promise<{ data: SwipeHistory[] }> =>
    api.get(`/swipe/disliked/${userId}`),

  clearSwipeHistory: (userId: number): Promise<{ data: { success: boolean; message: string } }> =>
    api.delete(`/swipe/history/${userId}`),
}
