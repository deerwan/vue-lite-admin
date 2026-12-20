# AGENTS.md

给 AI 编码助手的工作说明。设计背景和扩展方式见 [ARCHITECTURE.md](./ARCHITECTURE.md)，使用方式见 [README.md](./README.md)。

## 常用命令

- 开发：`pnpm dev`。Mock 默认开启，不需要后端，演示账号 `admin / 123456`
- 提交前自查：`pnpm check`（lint、类型检查、单测、构建）
- 单测：`pnpm test:unit:run <文件路径>`
- 端到端：`pnpm test:e2e`，会自动启动开发服务器

## 约定

- **语言**：代码注释、文档、提交信息使用中文
- **依赖方向**：`src/utils/**` 不能 import router、store、Element Plus 组件（`src/utils/icons.ts` 只登记 `@element-plus/icons-vue` 的图标，属于纯数据，是唯一例外）。需要这些能力时通过参数或 hooks 注入，装配只在 `src/main.ts`
- **接口**：统一写在 `src/api/**`，使用 `src/api/request.ts` 导出的 `request`，不要另建 axios 实例
- **Mock**：新增接口时在 `mocks/handlers.ts` 补上对应的 handler，否则端到端测试跑不通
- **菜单**：结构只有 `src/types/menu.ts` 的 `MenuRoute` 一份定义。前端模式的菜单在 `src/router/routes.ts`
- **页面**：放在 `src/views/<模块>/<页面>/index.vue`，路由名全局唯一
- **Element Plus**：组件在 SFC 里显式 import，不使用自动引入插件
- **测试**：单测和源码放在一起，路径为 `src/**/__tests__/*.spec.ts`
- **环境变量**：以 `VITE_` 开头，新增后在 `env.d.ts` 登记类型

## 容易踩的坑

- `src/main.ts` 里加载 Mock 的判断必须直接写 `import.meta.env.DEV`。包进配置对象的话，打包工具无法静态推断，Mock 代码会进生产包
- Mock 必须在 `app.use(router)` 之前启动，否则路由守卫的首次请求拿不到数据
- 端到端测试里判断地址用 `e2e/smoke.spec.ts` 里的 `atPath()` 和 `atLogin()`。不要用“以某某结尾”的正则，登录页地址 `/login?redirect=/examples/users` 同样以 `/examples/users` 结尾
