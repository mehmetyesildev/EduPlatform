import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Frontend Konfigürasyonu
export default defineConfig({
  plugins: [
    react(),
    // Tailwind v4 ile gelen zero-config yapısı. Derleme hızını artırmak için eklendi.
    tailwindcss(),
  ],
})