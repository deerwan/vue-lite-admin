const env = import.meta.env

/**
 * 应用配置，来自 .env 文件。新变量记得在 env.d.ts 里登记类型。
 */
export const appConfig = {
  /** 应用名称，显示在标题、登录页和侧栏 */
  title: env.VITE_APP_TITLE || 'Lite Admin',
  /** 接口基础路径 */
  apiBaseUrl: env.VITE_API_BASE_URL || '/api',
  /** 菜单来源：backend 由后端下发，frontend 使用 src/router/routes.ts 里的静态路由 */
  menuSource: env.VITE_MENU_SOURCE === 'frontend' ? ('frontend' as const) : ('backend' as const),
  /** 是否启用 Mock。Mock 依赖 Service Worker，所以只在开发环境生效 */
  enableMock: env.DEV && env.VITE_ENABLE_MOCK === 'true',
  /** 登录页的路由名 */
  loginRouteName: 'Login',
  /** 登录后的首页地址 */
  homePath: '/dashboard',
  /** 请求超时时间（毫秒） */
  requestTimeout: 15_000,
}
