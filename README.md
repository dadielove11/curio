# Curio

个人收藏管理应用。支持文字、图片等多种条目类型，带标签筛选、全文搜索和 Lightbox 预览。

## 技术栈

- **框架**：Next.js 15 App Router（TypeScript）
- **数据库**：Neon PostgreSQL + Drizzle ORM
- **认证**：Better Auth 1.x（邮密 + GitHub OAuth）

## 本地开发

**前置条件**：Node.js 18+、一个 Neon 数据库实例、GitHub OAuth App

```bash
# 安装依赖
npm install

# 复制环境变量模板并填写
cp .env.example .env.local

# 推送数据库 schema
npx drizzle-kit push

# 启动开发服务器
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。

## 环境变量

见 `.env.example`，需要配置：

| 变量 | 说明 |
|------|------|
| `DATABASE_URL` | Neon PostgreSQL 连接串 |
| `BETTER_AUTH_SECRET` | 随机密钥，`openssl rand -base64 32` 生成 |
| `BETTER_AUTH_URL` | 应用基础 URL |
| `NEXT_PUBLIC_APP_URL` | 同上（客户端可见） |
| `GITHUB_CLIENT_ID` | GitHub OAuth App 的 Client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App 的 Client Secret |

GitHub OAuth Callback URL 格式：`{BETTER_AUTH_URL}/api/auth/callback/github`

## 测试

```bash
npm test
```
