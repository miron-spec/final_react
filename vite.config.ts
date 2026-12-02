import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { host: '0.0.0.0' },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules\/(zod|react-hook-form|@hookform)\//.test(id)) return 'forms'
        },
      },
    },
  },
})
