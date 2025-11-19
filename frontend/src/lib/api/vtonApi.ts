import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export interface TryOnRequest {
  userId: number
  clothingId: number
  imageUrl: string
}

export interface TryOnResponse {
  userId: number
  clothingId: number
  tryOnUrl: string
  message?: string
}

export interface LightXResponse {
  status: string
  image: string // base64 encoded image
  error?: string
}

export interface PhotoUploadResponse {
  userId: number
  photoUrl: string
}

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

export interface ApiError {
  error: string
}

export const vtonApi = {
  uploadPhoto: async (userId: number, userImage: File): Promise<PhotoUploadResponse> => {
    const formData = new FormData()
    formData.append('userImage', userImage)

    const response = await axios.post<PhotoUploadResponse>(
      `${API_BASE_URL}/vton/user/${userId}/photo`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      }
    )
    return response.data
  },

  tryOn: async (userId: number, clothingId: number, imageUrl: string): Promise<TryOnResponse> => {
    const response = await axios.post<TryOnResponse>(
      `${API_BASE_URL}/vton/try-on`,
      { userId, clothingId, imageUrl },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 60000,
      }
    )
    return response.data
  },

  tryOnFromGallery: async (userId: number, clothingImage: File): Promise<LightXResponse> => {
    const formData = new FormData()
    formData.append('clothingImage', clothingImage)

    const response = await axios.post<LightXResponse>(
      `${API_BASE_URL}/vton/try-on/gallery?userId=${userId}`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      }
    )
    return response.data
  },

  getClothes: async (page: number = 0, size: number = 20): Promise<{ content: ClothingItem[]; totalElements: number; totalPages: number }> => {
    const response = await axios.get<{ content: ClothingItem[]; totalElements: number; totalPages: number }>(
      `${API_BASE_URL}/vton/clothing?page=${page}&size=${size}`,
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      }
    )
    return response.data
  }
}

export default vtonApi