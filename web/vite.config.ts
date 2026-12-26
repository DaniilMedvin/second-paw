import { copyFileSync, cpSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Демо без сервера: фото лежат рядом со страницей, а 404.html открывает вложенные адреса на GitHub Pages
const demoFiles: Plugin = {
  name: 'demo-files',
  closeBundle() {
    cpSync('../seed/photos', 'dist/photos', { recursive: true })
    copyFileSync('dist/index.html', 'dist/404.html')
  },
}

export default defineConfig(({ mode }) => ({
  base: mode === 'demo' ? '/second-paw/' : '/',
  plugins: [react(), mode === 'demo' && demoFiles],
  server: {
    proxy: { '/api': 'http://localhost:5080', '/photos': 'http://localhost:5080' },
  },
}))
