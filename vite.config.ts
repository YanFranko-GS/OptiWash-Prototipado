import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-leaflet') || id.includes('/leaflet/')) return 'vendor-map';
            if (id.includes('recharts'))        return 'vendor-charts';
            if (id.includes('framer-motion'))   return 'vendor-motion';
            if (id.includes('qrcode.react'))    return 'vendor-qr';
            if (id.includes('react-hook-form') || id.includes('@hookform') || id.includes('/zod/')) return 'vendor-forms';
            if (id.includes('react-dom') || id.includes('react-router')) return 'vendor-react';
            if (id.includes('zustand'))         return 'vendor-zustand';
            if (id.includes('sonner') || id.includes('lucide-react')) return 'vendor-ui';
          }
        },
      },
    },
    chunkSizeWarningLimit: 700,
    sourcemap: false,
  },
})
