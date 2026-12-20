import { HttpResponse, http } from 'msw/http'
import type { LoginPayload } from '@/api/auth'
import type { UserPayload, UserStatus } from '@/api/user'
import { activities, menus, stats, users, type MockUser } from './data'
import { signToken, verifyToken } from './jwt'

/**
 * access token 的有效期故意设得很短：页面放一分钟后随便点一个操作，
 * 就能在 Network 面板里看到 401 → refresh → 重放 的无感刷新过程。
 */
const ACCESS_TOKEN_TTL = 60
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60

function ok<T>(data: T) {
  return HttpResponse.json({ code: 0, message: 'ok', data })
}

function fail(message: string, code = 1000) {
  return HttpResponse.json({ code, message, data: null })
}

function unauthorized() {
  return HttpResponse.json({ code: 401, message: '登录已失效', data: null }, { status: 401 })
}

/** 从请求头里找出当前登录的用户，token 无效或过期时返回 null */
function currentUser(request: Request): MockUser | null {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '') ?? null
  const payload = verifyToken(token)
  if (!payload || payload.type !== 'access') return null
  return users.find((user) => user.id === payload.sub) ?? null
}

/** 模拟网络延迟 */
function delay(ms = 200) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const handlers = [
  // ---------- 登录鉴权 ----------
  http.post('/api/auth/login', async ({ request }) => {
    const { username, password } = (await request.json()) as LoginPayload
    const user = users.find((item) => item.username === username)
    if (!user || password !== '123456') return fail('用户名或密码错误', 1001)
    if (user.status === 0) return fail('账号已被停用', 1002)

    return ok({
      accessToken: signToken(user.id, 'access', ACCESS_TOKEN_TTL),
      refreshToken: signToken(user.id, 'refresh', REFRESH_TOKEN_TTL),
    })
  }),

  http.post('/api/auth/refresh', async ({ request }) => {
    const { refreshToken } = (await request.json()) as { refreshToken?: string }
    const payload = verifyToken(refreshToken ?? null)
    if (!payload || payload.type !== 'refresh') return unauthorized()

    return ok({
      accessToken: signToken(payload.sub, 'access', ACCESS_TOKEN_TTL),
      refreshToken: signToken(payload.sub, 'refresh', REFRESH_TOKEN_TTL),
    })
  }),

  http.post('/api/auth/logout', () => ok(null)),

  http.get('/api/auth/userinfo', ({ request }) => {
    const user = currentUser(request)
    if (!user) return unauthorized()

    // 拥有 * 权限码的角色能看到所有菜单和按钮
    const isAdmin = user.roles.includes('admin')
    return ok({
      id: user.id,
      username: user.username,
      nickname: user.nickname,
      avatar: '',
      roles: user.roles,
      permissions: isAdmin ? ['*'] : ['examples:user:list'],
    })
  }),

  http.get('/api/auth/menus', ({ request }) => {
    return currentUser(request) ? ok(menus) : unauthorized()
  }),

  // ---------- 首页 ----------
  http.get('/api/dashboard/stats', ({ request }) => {
    return currentUser(request) ? ok(stats) : unauthorized()
  }),

  http.get('/api/dashboard/activities', ({ request }) => {
    return currentUser(request) ? ok(activities) : unauthorized()
  }),

  // ---------- 用户管理 ----------
  http.get('/api/users', async ({ request }) => {
    if (!currentUser(request)) return unauthorized()

    const params = new URL(request.url).searchParams
    const keyword = (params.get('keyword') ?? '').trim().toLowerCase()
    const status = params.get('status')
    const page = Number(params.get('page')) || 1
    const pageSize = Number(params.get('pageSize')) || 10

    const matched = users.filter((user) => {
      const hitKeyword =
        !keyword || user.username.toLowerCase().includes(keyword) || user.nickname.includes(keyword)
      const hitStatus = status === null || status === '' || String(user.status) === status
      return hitKeyword && hitStatus
    })

    await delay()
    return ok({
      list: matched.slice((page - 1) * pageSize, page * pageSize),
      total: matched.length,
    })
  }),

  http.post('/api/users', async ({ request }) => {
    if (!currentUser(request)) return unauthorized()

    const payload = (await request.json()) as UserPayload
    if (users.some((user) => user.username === payload.username)) {
      return fail(`用户名 ${payload.username} 已存在`, 1002)
    }
    const user: MockUser = {
      id: `u${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...payload,
    }
    users.unshift(user)
    return ok(user)
  }),

  http.put('/api/users/:id', async ({ request, params }) => {
    if (!currentUser(request)) return unauthorized()

    const user = users.find((item) => item.id === params.id)
    if (!user) return fail('用户不存在', 1003)

    const payload = (await request.json()) as Partial<UserPayload>
    Object.assign(user, payload, { status: Number(payload.status) as UserStatus })
    return ok(user)
  }),

  http.delete('/api/users/:id', ({ request, params }) => {
    if (!currentUser(request)) return unauthorized()

    const index = users.findIndex((item) => item.id === params.id)
    if (index === -1) return fail('用户不存在', 1003)
    if (users[index]?.username === 'admin') return fail('不能删除管理员', 1004)

    users.splice(index, 1)
    return ok(null)
  }),
]
