import { api } from './userApi'

// Types
export interface ClothingItem {
  id: number
  brandId: number
  name: string
  description: string
  assetUrl: string
  price: number
  sizes: string
  fabric: string
  stockQuantity: number
  category: string
  color: string
  createdAt: string
  isActive: boolean
}

export interface CatalogResponse {
  content: ClothingItem[]
  pageable: {
    pageNumber: number
    pageSize: number
  }
  totalElements: number
  totalPages: number
}

export interface CatalogFilters {
  category?: string
  color?: string
  size?: string
  priceMin?: number
  priceMax?: number
  brandId?: number
  search?: string
}

// API Functions
export const catalogApi = {
  getCatalog: (page = 0, size = 20, filters?: CatalogFilters): Promise<{ data: CatalogResponse }> =>
    api.get(`/catalog?page=${page}&size=${size}${filters ? `&${new URLSearchParams(filters as any).toString()}` : ''}`),
  
  getCatalogByCategory: (category: string, page = 0, size = 20): Promise<{ data: CatalogResponse }> =>
    api.get(`/catalog/category/${category}?page=${page}&size=${size}`),
  
  getCatalogItem: (id: number): Promise<{ data: ClothingItem }> =>
    api.get(`/catalog/${id}`),

  searchCatalog: (query: string, page = 0, size = 20): Promise<{ data: CatalogResponse }> =>
    api.get(`/catalog/search?q=${encodeURIComponent(query)}&page=${page}&size=${size}`),

  getCategories: (): Promise<{ data: string[] }> =>
    api.get('/catalog/categories'),

  getColors: (): Promise<{ data: string[] }> =>
    api.get('/catalog/colors'),

  getSizes: (): Promise<{ data: string[] }> =>
    api.get('/catalog/sizes'),

  getBrands: (): Promise<{ data: Array<{ id: number; name: string }> }> =>
    api.get('/catalog/brands'),
}
