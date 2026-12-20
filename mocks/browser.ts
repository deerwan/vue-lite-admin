import { setupWorker } from 'msw/browser'
import { appConfig } from '@/config'
import { handlers } from './handlers'

/** 浏览器环境的 Mock。worker 脚本由 vite.config.ts 里的 msw 插件提供，不需要手动生成 */
const worker = setupWorker(...handlers)

/** 是否是发往后端接口的请求。接口基础路径可能是相对路径，也可能是一个完整的地址 */
function isApiRequest(request: Request): boolean {
  const apiBase = new URL(appConfig.apiBaseUrl, location.origin).href.replace(/\/$/, '')
  return request.url.startsWith(apiBase)
}

/**
 * 启动 Mock。
 * 没写 Mock 的接口请求会原样发给开发代理，不会拦下来；只有这类请求才在控制台提示。
 */
export async function startMockWorker(): Promise<void> {
  await worker.start({
    quiet: true,
    // Service Worker 也会接管页面、JS 模块、静态资源这些请求，它们本来就不归 Mock 管，
    // 按默认策略会刷屏告警，所以只对没匹配上的接口请求提示
    onUnhandledFrame: ({ frame, defaults }) => {
      if (frame.protocol !== 'http') return
      const { request } = frame.data as { request: Request }
      if (isApiRequest(request)) defaults.warn()
    },
  })
}
