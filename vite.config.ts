import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { msw } from 'msw/vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd())
  const apiBaseUrl = env.VITE_API_BASE_URL || '/api'

  return {
    plugins: [
      vue(),
      vueDevTools(),
      // 开发时由 dev server 直接提供 mockServiceWorker.js，仓库里不需要放生成文件。
      // Mock 只在开发环境生效，所以构建时不加载这个插件，worker 脚本也就不会进产物
      ...(command === 'serve' ? [msw({ mode: 'worker-only' })] : []),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      // 在 .env.development 里填写 VITE_PROXY_TARGET 后，接口请求会被转发到后端服务
      proxy: env.VITE_PROXY_TARGET
        ? { [apiBaseUrl]: { target: env.VITE_PROXY_TARGET, changeOrigin: true } }
        : undefined,
    },
    build: {
      rollupOptions: {
        output: {
          // 把不常变动的运行库拆成独立 chunk，发版后浏览器可以继续命中长缓存。
          // 不拆 element-plus：它按页面懒加载，集中成一块反而会加大首屏体积
          manualChunks(id) {
            if (!id.includes('node_modules')) return
            if (id.includes('/axios/')) return 'axios'
            if (
              id.includes('/vue/') ||
              id.includes('@vue/') ||
              id.includes('vue-router') ||
              id.includes('pinia')
            ) {
              return 'vue-vendor'
            }
            return
          },
        },
      },
    },
  }
})
