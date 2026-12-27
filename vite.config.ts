import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: ['index.html', 'terms/index.html', 'privacy/index.html'],
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
