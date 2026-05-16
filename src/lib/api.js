import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('slb_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('slb_token')
      localStorage.removeItem('slb_user')
      window.location.href = '/login'
    }
    return Promise.reject(err.response?.data || { message: 'Terjadi kesalahan' })
  }
)

export default api
