# vue-lite-admin

基于 Vue 3 + Element Plus 的轻量中后台脚手架。只保留一个中后台项目最需要的能力——登录鉴权、动态菜单、按钮权限、请求层——其余交给你的业务。

## 特性

- **登录鉴权**：JWT 双 token，access token 过期后无感刷新。并发请求只刷新一次，每个请求最多重放一次
- **动态菜单**：菜单默认由后端下发，改一个环境变量即可切到前端静态路由，两种模式共用同一份菜单结构
- **按钮权限**：`v-permission` 指令和 `hasPermission()`，支持通配权限码 `*`
- **请求层**：统一响应结构和错误提示，不依赖 router 和 store，可以单测
- **Mock**：基于 MSW，不需要后端就能跑通完整登录流程，生产包里不包含 Mock 代码
- **工程化**：TypeScript 严格模式、oxlint + ESLint + Prettier、Vitest 单测、Playwright 端到端测试、git hooks、CI、Docker

## 技术栈

| 类别     | 选型                                                  |
| -------- | ----------------------------------------------------- |
| 框架     | Vue 3.5（`<script setup>`）                           |
| UI       | Element Plus 2.x（全量样式，组件显式按需引入）        |
| 路由     | Vue Router 5                                          |
| 状态     | Pinia 4                                               |
| 请求     | axios                                                 |
| 构建     | Vite 8                                                |
| 语言     | TypeScript 6                                          |
| 代码质量 | oxlint + ESLint + Prettier + vue-tsc                  |
| 测试     | Vitest + Vue Test Utils（单测）、Playwright（端到端） |
| Mock     | MSW 3                                                 |
| 规范     | lefthook + commitlint（Conventional Commits）         |

## 快速开始

环境要求：Node `^22.18.0 || >=24.12.0`，pnpm 12（版本锁定在 `package.json` 的 `packageManager` 字段）。

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:5173>，使用演示账号登录：

| 账号       | 密码     | 说明                                     |
| ---------- | -------- | ---------------------------------------- |
| `admin`    | `123456` | 管理员，拥有全部权限                     |
| `zhangsan` | `123456` | 只有列表权限，看不到新增、编辑、删除按钮 |

Mock 里 access token 的有效期故意设成了 60 秒。登录后等一分钟再操作，可以在 Network 面板里看到 `401 → refresh → 重放` 的无感刷新过程。

## 常用命令

| 命令                 | 作用                                   |
| -------------------- | -------------------------------------- |
| `pnpm dev`           | 启动开发服务器                         |
| `pnpm build`         | 类型检查 + 生产构建，输出到 `dist/`    |
| `pnpm preview`       | 本地预览构建产物                       |
| `pnpm lint`          | oxlint + ESLint + Prettier 检查        |
| `pnpm fix`           | 自动修复 lint 和格式问题               |
| `pnpm type-check`    | 仅做类型检查                           |
| `pnpm test:unit`     | 单测（监听模式）                       |
| `pnpm test:unit:run` | 单测（跑一次）                         |
| `pnpm test:e2e`      | 端到端测试，会自动启动开发服务器       |
| `pnpm check`         | 提交前自查：lint、类型检查、单测、构建 |

端到端测试首次运行前需要安装浏览器：`pnpm exec playwright install chromium`。

## 目录结构

```
.
├── e2e/                  # 端到端测试
├── mocks/                # Mock 接口与数据（仅开发环境）
├── public/
├── src/
│   ├── api/              # 接口定义，按业务模块拆分；request.ts 是唯一的请求实例
│   ├── assets/styles/    # 全局样式和主题变量
│   ├── components/       # 通用组件
│   ├── config/           # 应用配置，读取 .env
│   ├── directives/       # v-permission
│   ├── layouts/          # BasicLayout / BlankLayout，以及侧栏、顶栏、面包屑
│   ├── router/           # 路由表、守卫、动态路由注册
│   ├── stores/           # Pinia：user（会话）、access（权限与菜单）、app（界面偏好）
│   ├── types/            # 接口和菜单的类型约定
│   ├── utils/            # 请求层、token、权限判断等
│   └── views/            # 页面，examples/ 是可以直接删除的示例
├── .env*                 # 环境变量
├── .github/workflows/    # CI
├── Dockerfile
└── nginx.conf
```

## 环境变量

| 变量                | 默认值                     | 说明                                                                   |
| ------------------- | -------------------------- | ---------------------------------------------------------------------- |
| `VITE_APP_TITLE`    | `Lite Admin`               | 应用名称，显示在标题、登录页和侧栏                                     |
| `VITE_API_BASE_URL` | `/api`                     | 接口基础路径，同时作为开发代理的前缀                                   |
| `VITE_MENU_SOURCE`  | `backend`                  | 菜单来源：`backend` 由后端下发，`frontend` 使用 `src/router/routes.ts` |
| `VITE_ENABLE_MOCK`  | 开发 `true` / 生产 `false` | 是否启用 Mock。只在开发环境生效                                        |
| `VITE_PROXY_TARGET` | 空                         | 后端接口地址，填写后开发服务器会转发接口请求                           |

新增变量后在 `env.d.ts` 里登记类型。所有 `VITE_` 变量都会打进构建产物，不要放敏感信息。

## 接入真实后端

在 `.env.development` 里关闭 Mock 并填写后端地址：

```dotenv
VITE_ENABLE_MOCK=false
VITE_PROXY_TARGET=http://localhost:8080
```

开发服务器会把 `VITE_API_BASE_URL` 开头的请求原样转发到 `VITE_PROXY_TARGET`，路径不做重写（`/api/users` → `http://localhost:8080/api/users`）。没写 Mock 的接口在开启 Mock 时也会走这个代理，可以按接口逐步接入。

### 接口约定

| 接口             | 方法 | 入参                     | 出参 `data`                          |
| ---------------- | ---- | ------------------------ | ------------------------------------ |
| `/auth/login`    | POST | `{ username, password }` | `{ accessToken, refreshToken }`      |
| `/auth/refresh`  | POST | `{ refreshToken }`       | `{ accessToken, refreshToken }`      |
| `/auth/logout`   | POST | 无                       | 无                                   |
| `/auth/userinfo` | GET  | 无                       | `UserInfo`                           |
| `/auth/menus`    | GET  | 无                       | `MenuRoute[]`，仅 `backend` 模式需要 |

所有接口统一返回：

```json
{ "code": 0, "message": "ok", "data": {} }
```

- `code` 为 `0` 表示成功，其它值会弹出 `message` 作为错误提示
- 登录失效用 HTTP `401` 或业务码 `401` 表示，请求层会先尝试刷新 token，失败后再回到登录页
- 需要登录的接口从请求头 `Authorization: Bearer <accessToken>` 里取 token

成功码、登录失效码和请求超时都可以在 `src/api/request.ts` 创建请求实例时调整。

`UserInfo` 的结构：

```ts
interface UserInfo {
  id: string
  username: string
  nickname: string
  avatar: string
  roles: string[] // 角色
  permissions: string[] // 权限码，'*' 表示全部权限
}
```

### 菜单结构

后端模式和前端模式共用 `src/types/menu.ts` 里的 `MenuRoute`。以用户管理为例：

```json
[
  {
    "path": "/dashboard",
    "name": "Dashboard",
    "component": "examples/dashboard/index",
    "meta": { "title": "首页", "icon": "dashboard", "keepAlive": true }
  },
  {
    "path": "/examples",
    "name": "Examples",
    "meta": { "title": "示例", "icon": "example" },
    "children": [
      {
        "path": "users",
        "name": "ExamplesUsers",
        "component": "examples/users/index",
        "meta": { "title": "用户管理", "icon": "user", "permissions": ["examples:user:list"] }
      }
    ]
  }
]
```

- `path`：顶层写绝对路径，子级写相对路径
- `name`：路由名，全局唯一。页面要缓存时靠它匹配
- `component`：页面写相对 `src/views` 的路径，不带 `.vue`，`index` 结尾可以省略。顶层节点可以写 `BasicLayout` 或 `BlankLayout` 指定布局，不写则统一放进 `BasicLayout`；不写 `component` 的节点只用于菜单分组
- `meta`：

| 字段           | 说明                                         |
| -------------- | -------------------------------------------- |
| `title`        | 页面标题，同时用作菜单文字和浏览器标签标题   |
| `icon`         | 菜单图标，取值在 `src/utils/icons.ts` 里登记 |
| `hidden`       | 在菜单里隐藏，适合详情页、编辑页             |
| `keepAlive`    | 缓存页面状态，切回时保留滚动位置和表单内容   |
| `requiresAuth` | 是否需要登录，默认需要                       |
| `link`         | 外链地址，配置后点击菜单会在新窗口打开       |
| `permissions`  | 访问所需的权限码，任一满足即可               |
| `roles`        | 访问所需的角色，任一满足即可                 |

后端下发的菜单在前端还会按权限再过滤一次，没有可见子节点的分组不会出现在菜单里。

### 权限

- 权限码完全由你的后端定义，前端只做匹配，约定 `*` 表示全部权限
- 菜单和路由访问：在 `meta` 里配置 `permissions` 或 `roles`，两者都配置时任一满足即可
- 按钮：`<el-button v-permission="'examples:user:add'">新增</el-button>`，权限不足时该元素不会渲染。多个权限码传数组，任一满足即可
- 逻辑判断：`useAccessStore().hasPermission('examples:user:add')`，`hasRole()` 同理

## 新增一个页面

以“订单列表”为例：

1. 新建页面 `src/views/order/list/index.vue`
2. 加菜单：后端下发一个节点（`component: 'order/list'`），或者在前端模式下往 `src/router/routes.ts` 加同样的节点
3. 定义接口：新建 `src/api/order.ts`，通过 `src/api/request.ts` 的 `request` 发请求
4. 写 Mock：在 `mocks/handlers.ts` 里加 handler，数据放在 `mocks/data.ts`
5. 需要新图标时，在 `src/utils/icons.ts` 的图标表里登记

## 删除示例

示例代码集中在少数几个位置，删掉互不影响：

- 页面：`src/views/examples/`
- 前端模式菜单：`src/router/routes.ts` 里的 `Examples` 节点
- 接口与 Mock：`src/api/dashboard.ts`、`src/api/user.ts`，以及 `mocks/` 里对应的 handler 和数据
- 删掉首页后，把 `src/config/index.ts` 的 `homePath` 改成你的首页地址

## 部署

### Docker

```bash
docker build -t vue-lite-admin .
docker run -d -p 8080:80 vue-lite-admin
```

镜像分两个阶段：`node:24-alpine` 里构建，产物拷进 `nginx:stable-alpine`。`nginx.conf` 已经配好单页应用回退、gzip、带哈希的静态资源长缓存和基础安全响应头，HSTS/CSP 与接口反向代理的写法在里面以注释给出了示例。

环境变量在构建时读取。如果同一份镜像要部署到不同环境，把会变的配置留给 `VITE_API_BASE_URL` 这类稳定的相对路径，或者用 nginx 做转发。

### 手动部署

```bash
pnpm build
```

把 `dist/` 交给任意静态服务器。注意：前端路由使用 history 模式，服务器需要把找不到的路径回退到 `index.html`。

## 参与开发

- 提交前会自动跑 oxlint、ESLint 和 Prettier，推送前会跑类型检查（由 lefthook 安装的 git hooks）
- 提交信息遵循 Conventional Commits，例如 `feat(order): 新增订单列表页`
- 设计思路和扩展方式见 [ARCHITECTURE.md](./ARCHITECTURE.md)

## License

[MIT](./LICENSE)
