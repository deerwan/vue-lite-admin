import type { PageQuery, PageResult } from '@/types/api'
import { request } from './request'

export type UserStatus = 0 | 1

export interface User {
  id: string
  username: string
  nickname: string
  email: string
  /** 0 停用，1 启用 */
  status: UserStatus
  /** 角色名 */
  roles: string[]
  createdAt: string
}

export interface UserQuery extends PageQuery {
  /** 按用户名或昵称模糊搜索 */
  keyword?: string
  status?: UserStatus
}

export type UserPayload = Pick<User, 'username' | 'nickname' | 'email' | 'status' | 'roles'>

export function getUsersApi(params: UserQuery) {
  return request.get<PageResult<User>>('/users', { params })
}

export function createUserApi(data: UserPayload) {
  return request.post<User>('/users', data)
}

export function updateUserApi(id: string, data: UserPayload) {
  return request.put<User>(`/users/${id}`, data)
}

export function deleteUserApi(id: string) {
  return request.delete<void>(`/users/${id}`)
}
