import { expect, type Page, test } from '@playwright/test'

/**
 * 在登录页用给定账号登录。要求页面已经停在登录页（直接访问受保护地址会自动跳过来）。
 * 演示账号：admin（管理员）、zhangsan（只有列表权限），密码都是 123456。
 */
async function login(page: Page, username = 'admin', password = '123456') {
  await page.getByRole('textbox', { name: '用户名' }).fill(username)
  await page.getByRole('textbox', { name: '密码' }).fill(password)
  await page.getByRole('button', { name: '登录' }).click()
}

/**
 * 按路径精确判断当前地址。不能用“以某某结尾”的正则：
 * 登录页地址 /login?redirect=/examples/users 同样以 /examples/users 结尾，会让断言提前通过
 */
const atPath = (path: string) => (url: URL) => url.pathname === path

/** 登录页地址，redirect 参数记着来源页 */
const atLogin = (redirect: string) => (url: URL) =>
  url.pathname === '/login' && url.searchParams.get('redirect') === redirect

// 每个用例使用全新的浏览器上下文，登录态和 localStorage 互不影响

test.describe('登录与会话', () => {
  test('未登录访问首页会跳到登录页，登录后进入首页', async ({ page }) => {
    await page.goto('/')

    // 根地址先重定向到首页，再去登录页，所以记下来的来源页是首页
    await expect(page).toHaveURL(atLogin('/dashboard'))
    await login(page)

    await expect(page).toHaveURL(atPath('/dashboard'))
    await expect(page.getByRole('heading', { name: /欢迎回来/ })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: '首页' })).toBeVisible()
    await expect(page.getByRole('menuitem', { name: '示例' })).toBeVisible()
  })

  test('密码错误时提示原因，并留在登录页', async ({ page }) => {
    await page.goto('/login')
    await login(page, 'admin', 'wrong-password')

    await expect(page.getByText('用户名或密码错误')).toBeVisible()
    await expect(page).toHaveURL(atPath('/login'))
  })

  test('登录后回到来源地址', async ({ page }) => {
    await page.goto('/examples/users')
    await expect(page).toHaveURL(atLogin('/examples/users'))

    await login(page)

    await expect(page).toHaveURL(atPath('/examples/users'))
    await expect(page.getByRole('columnheader', { name: '用户名' })).toBeVisible()
  })

  test('在动态路由地址上整页刷新，仍然保持登录', async ({ page }) => {
    await page.goto('/examples/users')
    await login(page)
    await expect(page).toHaveURL(atPath('/examples/users'))

    await page.reload()

    await expect(page).toHaveURL(atPath('/examples/users'))
    await expect(page.getByText('共 12 条')).toBeVisible()
    await expect(page.locator('.el-table__body tr')).toHaveCount(10)
  })

  test('退出登录后回到登录页，再访问受保护页面需要重新登录', async ({ page }) => {
    await page.goto('/login')
    await login(page)
    await expect(page).toHaveURL(atPath('/dashboard'))

    await page.locator('.header-user').click()
    await page.getByText('退出登录').click()

    await expect(page).toHaveURL(atPath('/login'))
    await page.goto('/dashboard')
    await expect(page).toHaveURL(atLogin('/dashboard'))
  })
})

test.describe('业务页面', () => {
  test('通过菜单进入用户管理，新增用户后列表更新', async ({ page }) => {
    await page.goto('/login')
    await login(page)
    await expect(page).toHaveURL(atPath('/dashboard'))

    await page.getByRole('menuitem', { name: '示例' }).click()
    await page.getByRole('menuitem', { name: '用户管理' }).click()
    await expect(page).toHaveURL(atPath('/examples/users'))

    await page.getByRole('button', { name: '新增' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('用户名').fill('e2e-user')
    await dialog.getByLabel('昵称').fill('端到端测试')
    await dialog.getByRole('button', { name: '保存' }).click()

    await expect(page.getByText('新增成功')).toBeVisible()
    await expect(page.getByRole('cell', { name: 'e2e-user' })).toBeVisible()
    await expect(page.getByText('共 13 条')).toBeVisible()
  })

  test('重名时展示后端返回的错误原因，弹窗保持打开', async ({ page }) => {
    await page.goto('/examples/users')
    await login(page)
    await expect(page).toHaveURL(atPath('/examples/users'))

    await page.getByRole('button', { name: '新增' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('用户名').fill('admin')
    await dialog.getByLabel('昵称').fill('重复的管理员')
    await dialog.getByRole('button', { name: '保存' }).click()

    await expect(page.getByText('用户名 admin 已存在')).toBeVisible()
    await expect(dialog).toBeVisible()
  })

  test('搜索与分页', async ({ page }) => {
    await page.goto('/examples/users')
    await login(page)
    await expect(page).toHaveURL(atPath('/examples/users'))

    await page.getByRole('button', { name: '下一页' }).click()
    await expect(page.locator('.el-table__body tr')).toHaveCount(2)

    await page.getByPlaceholder('用户名 / 昵称').fill('admin')
    await page.getByRole('button', { name: '查询' }).click()
    await expect(page.locator('.el-table__body tr')).toHaveCount(1)
    await expect(page.getByRole('cell', { name: 'admin' })).toBeVisible()
  })

  test('只有列表权限的账号能看页面，但看不到操作按钮', async ({ page }) => {
    await page.goto('/examples/users')
    await login(page, 'zhangsan')

    await expect(page).toHaveURL(atPath('/examples/users'))
    await expect(page.locator('.el-table__body tr')).toHaveCount(10)
    await expect(page.getByRole('button', { name: '新增' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: '编辑' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: '删除' })).toHaveCount(0)
  })

  test('登录后访问未知地址显示 404 页面', async ({ page }) => {
    await page.goto('/login')
    await login(page)
    await expect(page).toHaveURL(atPath('/dashboard'))

    await page.goto('/no-such-page')

    await expect(page.getByRole('heading', { name: '页面不存在' })).toBeVisible()
  })

  test('通过设置面板切换深色主题并刷新后保持', async ({ page }) => {
    await page.goto('/login')
    await login(page)
    await expect(page).toHaveURL(atPath('/dashboard'))

    await page.getByRole('button', { name: '设置' }).click()
    await page.getByRole('radio', { name: '深色' }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)

    await page.reload()

    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
  })

  test('默认的自动模式跟随系统深浅色偏好', async ({ page }) => {
    // 全新的浏览器上下文里没有本地偏好，主题处于默认的“自动”模式
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/login')
    await login(page)
    await expect(page).toHaveURL(atPath('/dashboard'))

    await expect(page.locator('html')).toHaveClass(/\bdark\b/)

    // 系统切换到浅色时，自动模式应随之取消暗色，且无需刷新
    await page.emulateMedia({ colorScheme: 'light' })
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
  })
})
