import { request } from './request'

export interface DashboardStats {
  userCount: number
  activeToday: number
  orderCount: number
  sales: number
}

export interface Activity {
  id: string
  user: string
  action: string
  ip: string
  createdAt: string
}

export function getStatsApi() {
  return request.get<DashboardStats>('/dashboard/stats')
}

export function getActivitiesApi() {
  return request.get<Activity[]>('/dashboard/activities')
}
