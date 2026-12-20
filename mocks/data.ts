import { asyncMenus } from '@/router/routes'

export interface MockUser {
  id: string
  username: string
  nickname: string
  email: string
  status: 0 | 1
  roles: string[]
  createdAt: string
}

function daysAgo(days: number, hour = 9) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 12, 0, 0)
  return date.toISOString()
}

function user(
  id: number,
  username: string,
  nickname: string,
  roles: string[],
  days: number,
  status: 0 | 1 = 1,
): MockUser {
  return {
    id: `u${id}`,
    username,
    nickname,
    email: `${username}@example.com`,
    status,
    roles,
    createdAt: daysAgo(days, id % 12),
  }
}

/** 用户表。数据只存在内存里，刷新页面后恢复初始状态 */
export const users: MockUser[] = [
  user(1, 'admin', '管理员', ['admin'], 120),
  user(2, 'zhangsan', '张三', ['editor'], 88),
  user(3, 'lisi', '李四', ['viewer'], 75, 0),
  user(4, 'wangwu', '王五', ['editor', 'viewer'], 61),
  user(5, 'zhaoliu', '赵六', ['viewer'], 47),
  user(6, 'sunqi', '孙七', ['viewer'], 35, 0),
  user(7, 'zhouba', '周八', ['editor'], 28),
  user(8, 'wujiu', '吴九', ['viewer'], 19),
  user(9, 'zhengshi', '郑十', ['viewer'], 11),
  user(10, 'qianyi', '钱一', ['editor'], 6),
  user(11, 'liuer', '刘二', ['viewer'], 2),
  user(12, 'chensan', '陈三', ['viewer'], 1),
]

export const stats = {
  userCount: 1286,
  activeToday: 342,
  orderCount: 91,
  sales: 128640,
}

export const activities = [
  { id: 'a1', user: '张三', action: '新增', ip: '10.8.12.31', createdAt: daysAgo(0, 14) },
  { id: 'a2', user: '管理员', action: '登录', ip: '10.8.12.8', createdAt: daysAgo(0, 9) },
  { id: 'a3', user: '王五', action: '编辑', ip: '10.8.12.47', createdAt: daysAgo(1, 18) },
  { id: 'a4', user: '管理员', action: '删除', ip: '10.8.12.8', createdAt: daysAgo(1, 11) },
  { id: 'a5', user: '周八', action: '登录', ip: '10.8.12.52', createdAt: daysAgo(2, 16) },
]

/** 后端模式下发的菜单。和前端模式共用同一份定义，保证两种模式行为一致 */
export const menus = asyncMenus
