import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' giúp site chạy được ở cả dạng https://<user>.github.io/<repo>/ lẫn https://<user>.github.io/
export default defineConfig({
  base: './',
  plugins: [react()],
})
