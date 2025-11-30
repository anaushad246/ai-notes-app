import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
// CRITICAL: Setup the development server proxy
  server: {
    port: 5173, // Default Vite port
    proxy: {
      // Proxy all requests starting with /api/v1
      '/api/v1': {
        // Target your running Node.js/Express server
        target: 'http://localhost:8080', 
        changeOrigin: true,
        secure: false,
        // The rewrite is not strictly necessary if your backend path matches, 
        // but including it ensures the path is clean.
        // rewrite: (path) => path.replace(/^\/api\/v1/, '/api/v1'), 
      },
    },
  },
})
