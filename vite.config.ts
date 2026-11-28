import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 构建时注入子路径（VITE_BASE=/little-atlas/）；其余生产构建（EdgeOne 等）用相对路径
const REPO_BASE = '/little-atlas/'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: process.env.VITE_BASE || './',
  server: { host: '127.0.0.1', port: 5180 },
  build: { target: 'es2020', cssCodeSplit: true },
}))
