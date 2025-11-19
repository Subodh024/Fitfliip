import { api } from './userApi'

// Types
export interface AddToCartRequest {
  userId: number
  clothingId: number
  quantity: number
  selectedSize: string
}

export interface CartItem {
  id: number
  userId: number
  clothingId: number
  clothingName: string
  clothingImage: string
  price: number
  quantity: number
  selectedSize: string
  subtotal: number
}

export interface AddToCartResponse {
  success: boolean
  message: string
  cartItem: CartItem
}

export interface CartResponse {
  userId: number
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
}

export interface CheckoutRequest {
  userId: number
  paymentMethod: 'stripe' | 'esewa' | 'khalti'
  shippingAddress: string
  paymentToken: string
}

export interface CheckoutResponse {
  orderId: number
  paymentStatus: 'COMPLETED' | 'PENDING' | 'FAILED'
  paymentUrl?: string
  message: string
}

// API Functions
export const checkoutApi = {
  addToCart: (data: AddToCartRequest): Promise<{ data: AddToCartResponse }> =>
    api.post('/cart/add', data),
  
  getCart: (userId: number): Promise<{ data: CartResponse }> =>
    api.get(`/cart/${userId}`),
  
  updateCartItem: (cartItemId: number, quantity: number): Promise<{ data: AddToCartResponse }> =>
    api.put(`/cart/update/${cartItemId}`, { quantity }),
  
  removeFromCart: (cartItemId: number): Promise<{ data: { success: boolean; message: string } }> =>
    api.delete(`/cart/remove/${cartItemId}`),

  clearCart: (userId: number): Promise<{ data: { success: boolean; message: string } }> =>
    api.delete(`/cart/clear/${userId}`),

  checkout: (data: CheckoutRequest): Promise<{ data: CheckoutResponse }> =>
    api.post('/checkout', data),
}
