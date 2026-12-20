import type { RouteRecordRaw } from 'vue-router'
import { appConfig } from '@/config'
import type { MenuRoute } from '@/types/menu'

/**
 * 常量路由：不需要登录，也不出现在菜单里。
 * 登录后的路由由 guard.ts 根据菜单动态注册。
 */
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: appConfig.homePath,
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '403', requiresAuth: false },
  },
  {
    path: '/500',
    name: 'ServerError',
    component: () => import('@/views/error/500.vue'),
    meta: { title: '500', requiresAuth: false },
  },
  // 兜底：没有匹配到任何路由的地址都进 404。它需要登录，
  // 这样未登录时访问任意地址都会先去登录页，而不是暴露一个 404 页
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404' },
  },
]

/**
 * 前端模式（VITE_MENU_SOURCE=frontend）使用的菜单，结构见 types/menu.ts。
 * 删除示例时，把这里对应的节点一起删掉。
 */
export const asyncMenus: MenuRoute[] = [
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: 'examples/dashboard/index',
    meta: { title: '首页', icon: 'dashboard', keepAlive: true },
  },
  {
    path: '/examples',
    name: 'Examples',
    meta: { title: '示例', icon: 'example' },
    children: [
      {
        path: 'users',
        name: 'ExamplesUsers',
        component: 'examples/users/index',
        meta: { title: '用户管理', icon: 'user', permissions: ['examples:user:list'] },
      },
    ],
  },
]
