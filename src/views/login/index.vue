<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Lock, User } from '@element-plus/icons-vue'
import {
  ElButton,
  ElForm,
  ElFormItem,
  ElInput,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import { appConfig } from '@/config'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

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
    <div class="login-panel">
      <img class="login-panel__logo" src="/favicon.svg" alt="" />
      <h1 class="login-panel__title">{{ subtitle }}</h1>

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
        <ElButton
          class="login-panel__submit"
          type="primary"
          native-type="submit"
          :loading="loading"
        >
          登录
        </ElButton>
      </ElForm>

      <p v-if="appConfig.enableMock" class="login-panel__hint">演示账号：admin / 123456</p>
    </div>
  </div>
</template>

<style scoped>
.login {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  background-color: var(--app-body-bg);
}
.login-panel {
  width: 360px;
  padding: 36px 32px 28px;
  background-color: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);
}
.login-panel__logo {
  display: block;
  width: 48px;
  height: 48px;
  margin: 0 auto 12px;
}
.login-panel__title {
  margin: 0 0 24px;
  color: var(--el-text-color-primary);
  font-size: 20px;
  font-weight: 600;
  text-align: center;
}
.login-panel__submit {
  width: 100%;
  margin-top: 4px;
}
.login-panel__hint {
  margin: 16px 0 0;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  text-align: center;
}
</style>
