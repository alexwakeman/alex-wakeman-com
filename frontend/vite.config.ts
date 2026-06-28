import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In dev, the frontend calls the API with a relative `/api` path which Vite
// proxies to the local FastAPI backend. This keeps dev same-origin, so the
// backend's Origin guard and CORS allowlist behave exactly as in production.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: false,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
