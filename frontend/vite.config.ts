import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Dev proxy option to avoid CORS locally (uncomment if you prefer this approach)
    // proxy: {
    //   '/api/issue': { target: 'http://localhost:4001', changeOrigin: true },
    //   '/api/verify': { target: 'http://localhost:4002', changeOrigin: true },
    // },
  }
});
