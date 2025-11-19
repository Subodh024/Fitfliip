// Re-export all API modules and types for backward compatibility
export * from './api/userApi'
export * from './api/catalogApi'
export * from './api/swipeApi'
export * from './api/checkoutApi'
export * from './api/vtonApi'

// Explicit exports for main APIs to ensure they're available
export { userApi, api } from './api/userApi'
export { catalogApi } from './api/catalogApi'
export { swipeApi } from './api/swipeApi'
export { checkoutApi } from './api/checkoutApi'
export { vtonApi } from './api/vtonApi'

// Import the api instance from userApi
import { api } from './api/userApi'

// Additional APIs that might not be in modular files yet
export const recommendationApi = {
  getRecommendations: (data: { userId: number; limit: number }): Promise<any> =>
    api.post('/recommend', data),
}

export const cartApi = {
  addToCart: (data: { userId: number; clothingId: number; quantity: number; selectedSize: string }): Promise<any> =>
    api.post('/cart/add', data),
  
  getCart: (userId: number): Promise<any> =>
    api.get(`/cart/${userId}`),
  
  updateCartItem: (cartItemId: number, quantity: number): Promise<any> =>
    api.put(`/cart/update/${cartItemId}`, { quantity }),
  
  removeFromCart: (cartItemId: number): Promise<any> =>
    api.delete(`/cart/remove/${cartItemId}`),
}

export const notificationApi = {
  sendNotification: (data: { userId: number; notificationType: string; title: string; message: string; channel: string }): Promise<any> =>
    api.post('/notification/send', data),
  
  getNotificationHistory: (userId: number): Promise<any> =>
    api.get(`/notification/history/${userId}`),
  
  triggerNewItemNotification: (clothingId: number): Promise<any> =>
    api.post(`/notification/new-item/${clothingId}`),
}

export const healthApi = {
  checkHealth: (): Promise<any> =>
    api.get('/health'),
}

