import process from 'node:process'

import { defineConfig, devices } from '@playwright/test'

/**
 * 端到端测试跑在开发服务器上：Mock 只在开发环境启用，而登录等流程依赖 Mock 接口。
 * https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30 * 1000,
  expect: {
    timeout: 5_000,
  },
  /* 在 CI 上禁止 test.only 并重试失败用例 */
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // CI 上同时输出 GitHub 注解和 HTML 报告（失败时作为构建产物保留，里面有 trace）
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'pnpm dev',
    port: 5173,
    // 本地复用已经在跑的开发服务器；CI 上端口被占用说明有问题，直接报错
    reuseExistingServer: !process.env.CI,
  },
})
