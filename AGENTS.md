<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## 项目概览

Curio 全栈重写版（Next.js 15 App Router + Drizzle ORM + Neon PostgreSQL + Better Auth）。

- 认证：Better Auth 1.x，`lib/auth.ts`，支持邮密 + GitHub OAuth
- 数据库 ORM：Drizzle（`lib/schema.ts` + `lib/auth-schema.ts`），迁移在 `drizzle/`
- 主应用路由：`/app`（`app/app/page.tsx`），需登录
- API 路由：`app/api/entries/`、`app/api/entries/[id]/`、`app/api/presets/`

## 安全约束（违反即引入漏洞，不可跳过）

**路由鉴权**：每个 API Route Handler 必须调用 `requireSession(request)` 并以 `session.user.id` 隔离查询。PATCH/DELETE 必须同时带 `AND id = ? AND user_id = ?`，不接受客户端传入 `userId`。

**输入校验**：所有入参通过 `lib/entry-input.ts` 的 parse 函数处理，不得直接把 `request.json()` 的值写库。新增字段需同时更新 `parseCreateEntryInput` 和 `ALLOWED_PATCH_FIELDS`（PATCH 白名单）。

**字段硬限制**（已在 `lib/entry-input.ts` 实现）：
- `image`：≤ 700,000 字符（约 512KB base64）
- `tags`：≤ 20 条，每条 ≤ 50 字符
- `files[]`：每个附件 ≤ 500KB（实际大小从 base64 反算，不信任客户端报告的 `size`）

**CSRF**：Better Auth 默认 SameSite=Lax Cookie，无需额外 CSRF Token，不要改 Cookie 策略。

## 死代码警告

`lib/renderMd.ts` 已定义但**未被任何组件 import**，内容字段当前以纯文本渲染。如要启用 Markdown，需在组件里调用它并通过 `dangerouslySetInnerHTML` 渲染（注意 `renderMd` 内部已做 `esc()` 首步转义，安全的）。

## 依赖漏洞备注

`npm audit` 报告 6 个 Moderate，均为开发/构建时依赖（`drizzle-kit` 的 esbuild、Next.js 内部的 postcss），不影响生产，无需处理。
