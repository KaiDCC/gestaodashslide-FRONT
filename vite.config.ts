// Arquivo: vite.config.ts (ATUALIZADO)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    // Opcional: ajuste se quiser expor em rede
    host: '10.0.0.85',
    port: 5175, // porta front
    proxy: {
      '/api': {
        target: 'http://10.0.0.85:8005',
        changeOrigin: true,
        secure: false,
        // remove o prefixo /api antes de enviar pro backend
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
