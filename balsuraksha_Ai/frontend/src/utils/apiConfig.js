import axios from 'axios'

// Central API configuration — single source of truth for all API calls
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// Pre-configured axios instance with auth interceptor
const api = axios.create({
    baseURL: API_BASE,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' }
})

// Request interceptor — auto-attach auth token
api.interceptors.request.use((config) => {
    try {
        const auth = JSON.parse(localStorage.getItem('auth'))
        if (auth?.token) {
            config.headers.Authorization = `Bearer ${auth.token}`
        }
    } catch (e) { /* no auth */ }
    return config
}, (error) => Promise.reject(error))

// Response interceptor — normalize errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth')
            window.location.href = '/'
        }
        return Promise.reject(error)
    }
)

export { API_BASE }
export default api
