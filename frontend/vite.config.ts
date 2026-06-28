import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 后端 context-path 为 /api：
// - 打包构建时 base 设为 /api/，让静态资源 URL 带上下文前缀
// - 本地开发时 base 设为 /，应用壳与资源走 vite，/api/** 经 proxy 转发到后端，互不冲突
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/api/' : '/',
  plugins: [react()],
  build: {
    // 直接产出到后端构建输出目录，随 jar 一起打包
    outDir: '../target/classes/static',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      // 开发期把 /api 转发到后端（后端本就期望 /api/ai/... 路径，不重写）
      '/api': {
        target: 'http://localhost:8123',
        changeOrigin: true,
      },
    },
  },
}))
