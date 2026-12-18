import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// O frontend nunca fala com a Open-Meteo: todas as chamadas a /api
// são encaminhadas para o backend próprio (porta 3001).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
