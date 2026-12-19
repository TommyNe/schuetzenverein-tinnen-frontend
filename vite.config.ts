import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Im Dev-Modus werden /api und /media an das Backend durchgereicht.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.BACKEND_URL || 'http://localhost:8000'
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': backend,
        '/media': backend,
      },
    },
  }
})
