import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/analyze':  'http://localhost:8000',
      '/compare':  'http://localhost:8000',
      '/recommend':'http://localhost:8000',
      '/dispute':  'http://localhost:8000',
      '/history':  'http://localhost:8000',
      '/profile':  'http://localhost:8000',
    },
  },
})
