// ESM 没有 __dirname。fileURLToPath 和 URL 用来把相对路径换成绝对路径。
import { fileURLToPath, URL } from 'node:url'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
    }),
    react(),
    tailwindcss(),
  ],
  // 开发服务器和打包时，把以 @ 开头的导入解析到 src。
  // 编辑器里的跳转和类型检查靠 tsconfig.app.json 的 paths，两处要写成同一个目录。
  resolve: {
    alias: {
      // import.meta.url 是本配置文件的地址。
      // new URL('./src', ...) 得到 src 的文件 URL，fileURLToPath 再把它变成磁盘路径。
      // 这样 @/lib/env.ts 会指向 src/lib/env.ts。
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // 浏览器只访问开发服务器。以 /api 开头的请求转到本地后端。
  // 页面和接口同一源，不再触发跨域。只在 vite dev 时生效，打包结果不含这段配置。
  // 要让请求走进这里，.env.development 的 VITE_API_BASE_URL 必须是 /，不能写 http://localhost:8080。
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})