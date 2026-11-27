import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const REPO_BASE = '/little-atlas/'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // 本地开发保持根路径；生产构建使用 GitHub Pages 子路径
  base: mode === 'production' ? REPO_BASE : './',
  server: { host: '127.0.0.1', port: 5180 },
  build: { target: 'es2020', cssCodeSplit: true },
}))
