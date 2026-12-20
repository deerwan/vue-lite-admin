<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import {
  ElButton,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElMessage,
  ElMessageBox,
  ElOption,
  ElPagination,
  ElSelect,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElTag,
  vLoading,
  type FormInstance,
  type FormRules,
} from 'element-plus'
import dayjs from 'dayjs'
import {
  createUserApi,
  deleteUserApi,
  getUsersApi,
  updateUserApi,
  type User,
  type UserPayload,
  type UserQuery,
} from '@/api/user'

const ROLE_OPTIONS = [
  { value: 'admin', label: '管理员' },
  { value: 'editor', label: '编辑' },
  { value: 'viewer', label: '访客' },
]
const ROLE_LABELS: Record<string, string> = Object.fromEntries(
  ROLE_OPTIONS.map((role) => [role.value, role.label]),
)

// ---------- 列表查询 ----------

const query = reactive<UserQuery>({ page: 1, pageSize: 10, keyword: '', status: undefined })
const list = ref<User[]>([])
const total = ref(0)
const loading = ref(false)

async function fetchList() {
  loading.value = true
  try {
    const data = await getUsersApi(query)
    list.value = data.list
    total.value = data.total
  } catch {
    // 提示已由请求层处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.keyword = ''
  query.status = undefined
  handleSearch()
}

// 序号跨页连续
function indexOf(index: number) {
  return (query.page - 1) * query.pageSize + index + 1
}

// ---------- 新增 / 编辑 ----------

const dialog = reactive({ visible: false, saving: false, editingId: '' })
const formRef = ref<FormInstance>()
const form = reactive<UserPayload>(emptyForm())
const rules: FormRules<typeof form> = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [{ type: 'email', message: '请输入正确的邮箱', trigger: 'blur' }],
  roles: [{ required: true, type: 'array', message: '请选择角色', trigger: 'change' }],
}
const isEdit = computed(() => dialog.editingId !== '')

function emptyForm(): UserPayload {
  return { username: '', nickname: '', email: '', status: 1, roles: ['viewer'] }
}

function openCreate() {
  Object.assign(form, emptyForm())
  dialog.editingId = ''
  dialog.visible = true
}

function openEdit(record: User) {
  const { username, nickname, email, status, roles } = record
  Object.assign(form, { username, nickname, email, status, roles: [...roles] })
  dialog.editingId = record.id
  dialog.visible = true
}

async function submitForm() {
  if (!(await formRef.value?.validate().catch(() => false))) return

  const editing = isEdit.value
  dialog.saving = true
  try {
    if (editing) {
      await updateUserApi(dialog.editingId, form)
    } else {
      await createUserApi(form)
    }
    ElMessage.success(editing ? '修改成功' : '新增成功')
    dialog.visible = false
    await fetchList()
  } catch {
    // 提示已由请求层处理
  } finally {
    dialog.saving = false
  }
}

async function handleDelete(record: User) {
  try {
    await ElMessageBox.confirm(`确定删除用户「${record.nickname}」吗？`, '删除确认', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return // 用户取消了
  }

  try {
    await deleteUserApi(record.id)
    ElMessage.success('删除成功')
    // 删掉的是当前页最后一条时，退回上一页
    if (list.value.length === 1 && query.page > 1) query.page -= 1
    await fetchList()
  } catch {
    // 提示已由请求层处理
  }
}

onMounted(fetchList)
</script>

<template>
  <div class="users">
    <!-- 搜索区 -->
    <ElForm :inline="true" :model="query" class="users-search" @submit.prevent="handleSearch">
      <ElFormItem label="关键词">
        <ElInput
          v-model="query.keyword"
          placeholder="用户名 / 昵称"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
      </ElFormItem>
      <ElFormItem label="状态">
        <ElSelect
          v-model="query.status"
          placeholder="全部"
          clearable
          style="width: 140px"
          @clear="query.status = undefined"
        >
          <ElOption label="启用" :value="1" />
          <ElOption label="停用" :value="0" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem>
        <ElButton type="primary" @click="handleSearch">查询</ElButton>
        <ElButton @click="handleReset">重置</ElButton>
      </ElFormItem>
    </ElForm>

    <!-- 列表 -->
    <div class="users-card">
      <div class="users-toolbar">
        <ElButton v-permission="'examples:user:add'" type="primary" @click="openCreate">
          新增
        </ElButton>
      </div>

      <ElTable v-loading="loading" :data="list" row-key="id">
        <ElTableColumn type="index" label="序号" width="64" :index="indexOf" />
        <ElTableColumn prop="username" label="用户名" min-width="120" />
        <ElTableColumn prop="nickname" label="昵称" min-width="120" />
        <ElTableColumn label="角色" min-width="160">
          <template #default="{ row }">
            <ElTag v-for="role in row.roles" :key="role" size="small" class="users-role">
              {{ ROLE_LABELS[role] ?? role }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="状态" width="90">
          <template #default="{ row }">
            <ElTag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '启用' : '停用' }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="创建时间" min-width="160">
          <template #default="{ row }">
            {{ dayjs(row.createdAt).format('YYYY-MM-DD HH:mm') }}
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <ElButton
              v-permission="'examples:user:edit'"
              link
              type="primary"
              @click="openEdit(row as User)"
            >
              编辑
            </ElButton>
            <ElButton
              v-permission="'examples:user:delete'"
              link
              type="danger"
              @click="handleDelete(row as User)"
            >
              删除
            </ElButton>
          </template>
        </ElTableColumn>
      </ElTable>

      <div class="users-pagination">
        <ElPagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @change="fetchList"
        />
      </div>
    </div>

    <!-- 新增 / 编辑 -->
    <ElDialog
      v-model="dialog.visible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="480px"
      destroy-on-close
    >
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="80px">
        <ElFormItem label="用户名" prop="username">
          <ElInput v-model="form.username" :disabled="isEdit" />
        </ElFormItem>
        <ElFormItem label="昵称" prop="nickname">
          <ElInput v-model="form.nickname" />
        </ElFormItem>
        <ElFormItem label="邮箱" prop="email">
          <ElInput v-model="form.email" />
        </ElFormItem>
        <ElFormItem label="角色" prop="roles">
          <ElSelect v-model="form.roles" multiple placeholder="请选择角色">
            <ElOption
              v-for="role in ROLE_OPTIONS"
              :key="role.value"
              :label="role.label"
              :value="role.value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态" prop="status">
          <ElSwitch v-model="form.status" :active-value="1" :inactive-value="0" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="dialog.visible = false">取消</ElButton>
        <ElButton type="primary" :loading="dialog.saving" @click="submitForm">保存</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<style scoped>
.users {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.users-search {
  padding: 16px 16px 0;
  margin: 0;
  background-color: var(--el-bg-color);
  border-radius: 6px;
}
.users-card {
  padding: 16px;
  background-color: var(--el-bg-color);
  border-radius: 6px;
}
.users-toolbar {
  margin-bottom: 12px;
}
.users-role {
  margin-right: 6px;
}
.users-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
