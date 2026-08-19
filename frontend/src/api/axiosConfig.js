// =============================================================
// frontend/src/api/axiosConfig.js
// =============================================================
// PURPOSE:
//   Creates a pre-configured Axios instance.
//   All API calls in the app use this instance.
//
// WHY:
//   Instead of writing full URL every time:
//   axios.get('http://localhost:8000/api/eda/summary')
//
//   We write just the path:
//   api.get('/api/eda/summary')
//
//   If backend URL changes, update only THIS file.
// =============================================================

import axios from 'axios'

// Create custom Axios instance with default settings
const api = axios.create({
    // baseURL: All requests start with this URL
    // Vite proxy (vite.config.js) forwards /api
    // requests to http://localhost:8000
    baseURL: '',

    // timeout: Cancel request if no response in 30 seconds
    // Prevents app from hanging forever
    timeout: 30000,

    // headers: Sent with every request
    // 'Content-Type': 'application/json' tells FastAPI
    // that we are sending JSON data
    headers: {
        'Content-Type': 'application/json',
    },
})

// ── Request Interceptor ──
// Runs BEFORE every request is sent
// Like a security checkpoint going OUT
api.interceptors.request.use(
    (config) => {
        // You can add auth tokens here later
        // config.headers.Authorization = `Bearer ${token}`
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// ── Response Interceptor ──
// Runs AFTER every response is received
// Like a quality check coming IN
api.interceptors.response.use(
    (response) => {
        // Successful response (status 200-299)
        return response
    },
    (error) => {
        // Failed response (status 400+)
        console.error('API Error:', error.response?.data || error.message)
        return Promise.reject(error)
    }
)

export default api