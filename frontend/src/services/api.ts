import axios from 'axios'

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// API endpoints
export const authAPI = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
  register: (username: string, password: string) =>
    api.post('/auth/register', { username, password }),
  verify: () => api.get('/auth/verify'),
}

export const cameraAPI = {
  getAll: () => api.get('/cameras'),
  getById: (id: string) => api.get(`/cameras/${id}`),
  create: (data: { name: string; rtspUrl: string; location?: string }) =>
    api.post('/cameras', data),
  update: (id: string, data: any) => api.put(`/cameras/${id}`, data),
  delete: (id: string) => api.delete(`/cameras/${id}`),
  start: (id: string) => api.post(`/cameras/${id}/start`),
  stop: (id: string) => api.post(`/cameras/${id}/stop`),
}

export const alertAPI = {
  getAll: (params?: { page?: number; limit?: number; cameraId?: string }) =>
    api.get('/alerts', { params }),
  getByCamera: (cameraId: string, limit?: number) =>
    api.get(`/alerts/camera/${cameraId}`, { params: { limit } }),
  getStats: (params?: { cameraId?: string; hours?: number }) =>
    api.get('/alerts/stats', { params }),
}
