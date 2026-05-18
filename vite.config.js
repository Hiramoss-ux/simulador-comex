import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
  preview: { allowedHosts: true },
  build: {
    // Aviso só dispara acima de 1100 kB; o chunk tipi-ncm-data contém a tabela TIPI completa (~1 MB com descrições compostas).
    chunkSizeWarningLimit: 1100,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vendor: React + ReactDOM em chunk próprio (estável, cache de longo prazo).
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/scheduler')) {
            return 'react-vendor'
          }
          // Lucide concentra ~todos os ícones; chunk separado evita inflar páginas.
          if (id.includes('node_modules/lucide-react')) {
            return 'lucide'
          }
          if (id.includes('node_modules')) {
            return 'vendor'
          }
          // TIPI NCM data (~838 KB JSON) em chunk separado para não inflar o index.
          if (id.includes('tipiNCM.json')) {
            return 'tipi-ncm-data'
          }
        },
      },
    },
  },
})
