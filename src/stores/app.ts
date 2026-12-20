import { onScopeDispose, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import { STORAGE_KEYS } from '@/constants'
import { createStorage } from '@/utils/storage'

interface AppPreferences {
  sidebarCollapsed: boolean
  isDark: boolean
}

function prefersDark() {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  )
}

/** 小屏判断：与顶栏响应式隐藏共用同一个断点，避免多处硬编码 */
const MOBILE_MEDIA_QUERY = '(max-width: 768px)'

function isMobileViewport() {
  return typeof window.matchMedia === 'function' && window.matchMedia(MOBILE_MEDIA_QUERY).matches
}

/** 与业务无关的界面偏好：侧栏折叠、暗色模式 */
export const useAppStore = defineStore('app', () => {
  const storage = createStorage<AppPreferences>(STORAGE_KEYS.app, {
    sidebarCollapsed: false,
    isDark: prefersDark(),
  })
  const saved = storage.get()

  // 桌面端的侧栏折叠偏好，会写 localStorage。小屏抽屉开合是运行时状态，不污染这个偏好
  const preferredCollapsed = ref(saved.sidebarCollapsed === true)
  const isDark = ref(typeof saved.isDark === 'boolean' ? saved.isDark : prefersDark())
  const isMobile = ref(isMobileViewport())
  const sidebarCollapsed = ref(isMobile.value || preferredCollapsed.value)

  // isMobile 是运行时界面状态，不写 localStorage：刷新时按当前视口重新判定
  if (typeof window.matchMedia === 'function') {
    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY)
    const handleChange = (event: MediaQueryListEvent) => {
      isMobile.value = event.matches
      // 进入小屏收起侧栏（抽屉默认关闭）；回到桌面恢复用户原偏好
      sidebarCollapsed.value = event.matches || preferredCollapsed.value
    }
    mediaQuery.addEventListener('change', handleChange)
    // store 随 effect scope 销毁时解绑，避免 HMR 重跑 setup 累积监听
    onScopeDispose(() => mediaQuery.removeEventListener('change', handleChange))
  }

  // 桌面偏好与主题写回 localStorage，并同步 html 上的 dark 类。
  // index.html 里的内联脚本在首屏已经按同一个键处理过一次，这里保证运行期切换后保持一致
  watch(
    [preferredCollapsed, isDark],
    ([collapsed, dark]) => {
      storage.set({ sidebarCollapsed: collapsed, isDark: dark })
      document.documentElement.classList.toggle('dark', dark)
    },
    { immediate: true },
  )

  function toggleSidebar() {
    if (isMobile.value) {
      // 小屏只切换抽屉开合，不改桌面偏好
      sidebarCollapsed.value = !sidebarCollapsed.value
    } else {
      preferredCollapsed.value = !preferredCollapsed.value
      sidebarCollapsed.value = preferredCollapsed.value
    }
  }

  function closeSidebar() {
    sidebarCollapsed.value = true
  }

  function toggleDark() {
    isDark.value = !isDark.value
  }

  return { sidebarCollapsed, isDark, isMobile, toggleSidebar, closeSidebar, toggleDark }
})
