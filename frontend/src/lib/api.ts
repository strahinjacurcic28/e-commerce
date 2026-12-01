import type { Product } from '../types/product'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api'

export interface ApiEnvelope<T> {
  success: boolean
  data: T
  message?: string
  details?: unknown
}

export interface BackendProduct {
  id: number
  name: string
  category: string
  categorySlug: string
  description: string
  price: number
  salePrice: number | null
  material: string | null
  rating: number
  reviewsCount: number
  featured: boolean
  image: string
  gallery: string[]
  colors: string[]
  sizes: string[]
  stock: number
}

export const authStorage = {
  getToken: () => localStorage.getItem('nova-token'),
  setToken: (token: string) => localStorage.setItem('nova-token', token),
  clearToken: () => localStorage.removeItem('nova-token'),
}

async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers ?? {})
  const token = authStorage.getToken()

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(payload?.message ?? 'Request failed')
  }

  return payload?.data ?? payload
}

export const mapBackendProduct = (item: BackendProduct): Product => ({
  id: String(item.id),
  name: item.name,
  category: item.category as Product['category'],
  description: item.description,
  price: item.price,
  salePrice: item.salePrice ?? undefined,
  image: item.image,
  gallery: item.gallery,
  colors: item.colors,
  sizes: item.sizes,
  rating: Number(item.rating),
  reviews: item.reviewsCount,
  stock: item.stock,
  material: item.material ?? undefined,
  newArrival: item.featured,
})

export const authApi = {
  login: (payload: { email: string; password: string }) =>
    apiRequest<{ user: { id: number; firstName: string; lastName: string; email: string; role: string }; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  register: (payload: { firstName: string; lastName: string; email: string; password: string }) =>
    apiRequest<{ user: { id: number; firstName: string; lastName: string; email: string; role: string }; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest<{ user: { id: number; firstName: string; lastName: string; email: string; role: string } }>('/auth/me'),
  updateProfile: (payload: { firstName?: string; lastName?: string; email?: string; password?: string }) =>
    apiRequest<{ user: { id: number; firstName: string; lastName: string; email: string; role: string } }>('/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
}

export const cartApi = {
  getCart: () => apiRequest<Array<{ id: number; productId: number; name: string; size: string; color: string; quantity: number; unitPrice: number }>>('/cart'),
  addItem: (payload: { productId: number; size: string; color: string; quantity: number }) =>
    apiRequest<{ id: number; productId: number; name: string; size: string; color: string; quantity: number }[]>('/cart', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  clearCart: () => apiRequest<{ success: boolean }>('/cart', { method: 'DELETE' }),
}

export const orderApi = {
  getOrders: () =>
    apiRequest<Array<{ id: number; orderNumber: string; status: string; subtotal: number; shippingCost: number; total: number; paymentMethod: string; createdAt: string; city: string; country: string }>>('/orders'),
  create: (payload: {
    addressId?: number
    address?: {
      fullName: string
      phone?: string
      line1: string
      line2?: string
      city: string
      state?: string
      postalCode: string
      country: string
      isDefault?: boolean
    }
    paymentMethod: string
    shippingCost?: number
  }) =>
    apiRequest<{ id: number; orderNumber: string; subtotal: number; shippingCost: number; total: number; status: string; paymentMethod: string }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
}

export const productApi = {
  getFeatured: () => apiRequest<BackendProduct[]>('/products/featured'),
  getCategories: () => apiRequest<string[]>('/products/categories'),
  getProducts: () => apiRequest<BackendProduct[]>('/products'),
  getProduct: (id: number) => apiRequest<BackendProduct>(`/products/${id}`),
}
