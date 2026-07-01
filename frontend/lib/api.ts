import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (email: string, password: string) => {
    const formData = new FormData()
    formData.append('username', email)
    formData.append('password', password)
    return api.post('/auth/login', formData)
  },
  me: () => api.get('/auth/me'),
}

export const filesAPI = {
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/files/upload', formData)
  },
  getAll: () => api.get('/files/'),
  getAnalytics: (id: number) => api.get(`/files/${id}/analytics`),
  delete: (id: number) => api.delete(`/files/${id}`),
}


export const analyticsAPI = {
  getSummary: () => api.get('/analytics/summary'),
  getStats: (id: number) => api.get(`/analytics/file/${id}/stats`),
  getChart: (id: number, type: string) => api.get(`/analytics/file/${id}/chart/${type}`),
  export: (id: number) => api.get(`/analytics/file/${id}/export`),
  // NOUVEAU : Export PDF
  exportPDF: (id: number) => {
    return api.get(`/analytics/file/${id}/export-pdf`, {
      responseType: 'blob',  // Important pour le téléchargement de fichier
    })
  },
}