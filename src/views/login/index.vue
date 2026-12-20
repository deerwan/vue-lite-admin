<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock, Moon, Sunny, User } from '@element-plus/icons-vue'
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInput,
  ElSwitch,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import { appConfig } from '@/config'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const appStore = useAppStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
// Mock 模式下预填演示账号，接了真实后端后是空的
const form = reactive({
  username: appConfig.enableMock ? 'admin' : '',
  password: appConfig.enableMock ? '123456' : '',
})
const rules: FormRules<typeof form> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

/** 登录后回到来源页。只接受站内地址，避免开放重定向 */
function resolveRedirect() {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
    ? redirect
    : appConfig.homePath
}

async function handleSubmit() {
  if (!(await formRef.value?.validate().catch(() => false))) return

  loading.value = true
  try {
    await userStore.login(form)
    // 接下来的跳转由路由守卫接手：它会加载菜单并注册动态路由
    await router.replace(resolveRedirect())
  } catch {
    // 错误提示已由请求层统一弹出
  } finally {
    loading.value = false
  }
}

const subtitle = computed(() => `${appConfig.title} 管理系统`)
</script>

<template>
  <div class="login">
    <img class="login-bg" src="/bg.svg" alt="" aria-hidden="true" />

    <div class="login-theme">
      <ElSwitch
        inline-prompt
        :model-value="appStore.isDark"
        :active-icon="Sunny"
        :inactive-icon="Moon"
        :aria-label="appStore.isDark ? '切换到亮色模式' : '切换到暗色模式'"
        @change="appStore.toggleDark()"
      />
    </div>

    <div class="login-container">
      <div class="login-illustration">
        <img src="/login-illustration.svg" alt="" aria-hidden="true" />
      </div>

      <div class="login-form-wrap">
        <div class="login-form">
          <img class="login-logo" src="/favicon.svg" alt="" />
          <h1 class="login-title">{{ appConfig.title }}</h1>
          <p class="login-subtitle">{{ subtitle }}</p>

          <ElForm
            ref="formRef"
            :model="form"
            :rules="rules"
            size="large"
            @submit.prevent="handleSubmit"
          >
            <ElFormItem prop="username">
              <ElInput
                v-model="form.username"
                placeholder="用户名"
                :prefix-icon="User"
                autocomplete="username"
              />
            </ElFormItem>
            <ElFormItem prop="password">
              <ElInput
                v-model="form.password"
                type="password"
                placeholder="密码"
                :prefix-icon="Lock"
                show-password
                autocomplete="current-password"
              />
            </ElFormItem>
            <ElButton class="login-submit" type="primary" native-type="submit" :loading="loading">
              登录
            </ElButton>
          </ElForm>

          <p v-if="appConfig.enableMock" class="login-hint">演示账号：admin / 123456</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  overflow: hidden;
  background-color: var(--app-body-bg);
}

/* 底部波浪背景：固定在视口底部，不参与布局，顶部透明区不遮挡内容 */
.login-bg {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  width: 100%;
  height: auto;
  pointer-events: none;
  user-select: none;
}

.login-theme {
  position: fixed;
  top: 18px;
  right: 22px;
  z-index: 2;
}

.login-container {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  align-items: center;
  gap: 3rem;
  width: 100%;
  max-width: 1100px;
  padding: 0 48px;
}

.login-illustration {
  display: flex;
  justify-content: center;
}

.login-illustration img {
  width: 100%;
  max-width: 480px;
  height: auto;
}

.login-form-wrap {
  display: flex;
  justify-content: center;
}

.login-form {
  width: 100%;
  max-width: 360px;
}

.login-logo {
  display: block;
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
}

.login-title {
  margin: 0;
  color: var(--el-text-color-secondary);
  font:
    bold 30px Consolas,
    Monaco,
    monospace;
  letter-spacing: 2px;
  text-align: center;
  text-transform: uppercase;
}

.login-subtitle {
  margin: 8px 0 28px;
  color: var(--el-text-color-secondary);
  font-size: 14px;
  text-align: center;
}

.login-submit {
  width: 100%;
  margin-top: 4px;
}

.login-hint {
  margin: 16px 0 0;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  text-align: center;
}

/* 平板及以下：隐藏插画，表单居中，保留底部波浪 */
@media (max-width: 968px) {
  .login-container {
    grid-template-columns: 1fr;
    max-width: 460px;
    padding: 0 24px;
  }

  .login-illustration {
    display: none;
  }
}
</style>
