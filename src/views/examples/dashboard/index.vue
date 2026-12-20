<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElCard, ElCol, ElRow, ElTable, ElTableColumn, ElTag, vLoading } from 'element-plus'
import dayjs from 'dayjs'
import { getActivitiesApi, getStatsApi, type Activity, type DashboardStats } from '@/api/dashboard'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const nickname = computed(() => userStore.userInfo?.nickname || userStore.userInfo?.username || '')
const today = dayjs().format('YYYY年M月D日 dddd')

const stats = ref<DashboardStats | null>(null)
const activities = ref<Activity[]>([])
const loading = ref(false)

const cards = computed(() => [
  { label: '用户总数', value: stats.value?.userCount ?? '-' },
  { label: '今日活跃', value: stats.value?.activeToday ?? '-' },
  { label: '订单数', value: stats.value?.orderCount ?? '-' },
  { label: '销售额', value: stats.value ? `¥ ${stats.value.sales.toLocaleString()}` : '-' },
])

const actionTagType: Record<string, 'primary' | 'success' | 'warning' | 'danger'> = {
  登录: 'success',
  新增: 'primary',
  编辑: 'warning',
  删除: 'danger',
}

onMounted(async () => {
  loading.value = true
  try {
    const [statsData, activityData] = await Promise.all([getStatsApi(), getActivitiesApi()])
    stats.value = statsData
    activities.value = activityData
  } catch {
    // 提示已由请求层处理
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="dashboard">
    <ElCard shadow="never" class="dashboard-welcome">
      <h2 class="dashboard-greeting">你好，{{ nickname }}，欢迎回来</h2>
      <p class="dashboard-date">{{ today }}</p>
    </ElCard>

    <ElRow v-loading="loading" :gutter="16" class="dashboard-cards">
      <ElCol v-for="card in cards" :key="card.label" :xs="12" :sm="12" :md="6">
        <ElCard shadow="never" class="dashboard-card">
          <p class="dashboard-card__label">{{ card.label }}</p>
          <p class="dashboard-card__value">{{ card.value }}</p>
        </ElCard>
      </ElCol>
    </ElRow>

    <ElCard shadow="never">
      <template #header>最近操作</template>
      <ElTable v-loading="loading" :data="activities">
        <ElTableColumn prop="user" label="用户" min-width="120" />
        <ElTableColumn prop="action" label="操作" width="100">
          <template #default="{ row }">
            <ElTag :type="actionTagType[row.action]" size="small">{{ row.action }}</ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="ip" label="IP" min-width="140" />
        <ElTableColumn label="时间" min-width="180">
          <template #default="{ row }">{{
            dayjs(row.createdAt).format('YYYY-MM-DD HH:mm:ss')
          }}</template>
        </ElTableColumn>
      </ElTable>
    </ElCard>
  </div>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dashboard-greeting {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
}
.dashboard-date {
  margin: 0;
  color: var(--el-text-color-secondary);
}
.dashboard-card__label {
  margin: 0 0 12px;
  color: var(--el-text-color-secondary);
}
.dashboard-card__value {
  margin: 0;
  font-size: 28px;
  font-weight: 600;
}
</style>
