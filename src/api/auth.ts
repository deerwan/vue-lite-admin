import type { MenuRoute } from '@/types/menu'
import { request } from './request'

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface UserInfo {
  id: string
  username: string
  nickname: string
  avatar: string
  /** 角色 */
  roles: string[]
  /** 权限码，拥有 * 表示全部权限 */
  permissions: string[]
}

/** 登录，成功后返回双 token */
export function loginApi(payload: LoginPayload) {
  return request.post<TokenPair>('/auth/login', payload, { requestOptions: { skipAuth: true } })
}

export function logoutApi() {
  return request.post<null>('/auth/logout')
}

/** 当前登录用户的信息，包含角色和权限码 */
export function getUserInfoApi() {
  return request.get<UserInfo>('/auth/userinfo')
}

/** 后端模式下的菜单数据，结构见 types/menu.ts */
export function getMenusApi() {
  return request.get<MenuRoute[]>('/auth/menus')
}
