// frontend/vite.config.js
// Vite configuration file
// Sets up React plugin and proxy for API calls

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  server: {
    port: 3000,   // React runs on port 3000

    // Proxy API calls to FastAPI backend
    // Any request starting with /api will be
    // forwarded to http://localhost:8000
    // This avoids CORS errors during development
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  }
})