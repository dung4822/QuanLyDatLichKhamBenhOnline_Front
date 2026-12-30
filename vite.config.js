import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { PUBLIC_PAGES, renderSeoHtml } from './src/lib/seo.js'

// Sau khi build, tạo thêm dist/doctors/index.html, dist/availability/index.html...
// để Google và Zalo/Facebook thấy đúng tiêu đề, mô tả từng trang mà không cần chạy JavaScript.
function seoPages() {
  let outDir
  return {
    name: 'seo-pages',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    closeBundle() {
      const homeHtml = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      for (const path of Object.keys(PUBLIC_PAGES).filter((item) => item !== '/')) {
        const folder = resolve(outDir, path.slice(1))
        mkdirSync(folder, { recursive: true })
        writeFileSync(resolve(folder, 'index.html'), renderSeoHtml(homeHtml, path))
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      seoPages(),
    ],
    server: {
      proxy: {
        '/api': {
          // Mặc định theo API HTTPS; có thể chuyển sang HTTP fallback bằng .env.local.
          target: env.VITE_API_TARGET || 'https://localhost:7023',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  }
})
