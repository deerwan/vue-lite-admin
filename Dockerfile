# ---------- 构建阶段 ----------
FROM node:24-alpine AS builder
WORKDIR /app

# pnpm 版本以 package.json 的 packageManager 字段为准，避免两处维护
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN npm install -g "pnpm@$(node -p 'require("./package.json").packageManager.split("@")[1]')"

# --ignore-scripts：镜像里没有 .git，不需要安装 git hooks
RUN pnpm install --frozen-lockfile --ignore-scripts

COPY . .
RUN pnpm build

# ---------- 运行阶段 ----------
FROM nginx:stable-alpine
# 镜像里自带的默认站点配置会被下面这份替换
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
