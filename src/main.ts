import { createApp } from 'vue'
import { createPinia } from 'pinia'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

// Element Plus 采用全量样式 + 按需引入组件的方式：组件在各个 SFC 里显式 import，JS 会被 tree-shaking
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'nprogress/nprogress.css'
import '@/assets/styles/index.css'

import App from './App.vue'
import { requestHooks } from './api/request'
import { appConfig } from './config'
import { permission } from './directives/permission'
import { router } from './router'
import { setupRouterGuard } from './router/guard'
import { resetSession } from './stores/session'

// dayjs 的中文星期、月份等文案
dayjs.locale('zh-cn')

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)

  setupRouterGuard(router)
  app.directive('permission', permission)

  // 登录失效：清空会话并回到登录页
  let isRouterReady = false
  router.isReady().then(() => {
    isRouterReady = true
  })
  requestHooks.onUnauthorized = () => {
    resetSession()
    // 首次导航还没结束时，跳转交给路由守卫处理，避免两次导航互相抢
    if (isRouterReady && router.currentRoute.value.name !== appConfig.loginRouteName) {
      router.replace({
        name: appConfig.loginRouteName,
        query: { redirect: router.currentRoute.value.fullPath },
      })
    }
  }

  // Mock 必须先于路由就绪：路由守卫在首次跳转时就会请求用户信息和菜单。
  // 这里要直接写 import.meta.env.DEV：生产构建会把它替换成 false，这段代码才会连同
  // mocks 目录一起被打包工具去掉。只判断 appConfig.enableMock 做不到这一点
  if (import.meta.env.DEV && appConfig.enableMock) {
    const { startMockWorker } = await import('../mocks/browser')
    await startMockWorker()
  }

  app.use(router)
  app.mount('#app')
}

bootstrap()
