# 接口清单与环境变量

> 依据：Controller 源码扫描，核对日期 2026-12-29。所有端点前缀 `/api/v1`，响应统一包装为 `Api.Response<T>`（`common/Api.java:8`）。生产权限见 [ProductionSecurityConfig.java:60-66](../../backend/platform-api/src/main/java/com/example/platform/config/ProductionSecurityConfig.java)。

## 端点总表（9 个）

| # | 方法与路径 | 说明 | 参数 | 生产权限 | 来源 |
|---|-----------|------|------|---------|------|
| 1 | `GET /api/v1/health` | 健康检查，执行 `SELECT 1` | 无 | `permitAll` | `DirectoryController.java:11`、`DirectoryService.java:13`、`ProductionSecurityConfig.java:61` |
| 2 | `GET /api/v1/me` | 当前用户 | 无（ Authorization  Bearer 令牌） | `platform.read` | `DemoIdentityController.java:16-20` |
| 3 | `GET /api/v1/organizations/current` | 当前租户组织（`id,name`） | 无 | `platform.read` | `DirectoryController.java:12`、`DirectoryService.java:20-22` |
| 4 | `GET /api/v1/departments/tree` | 部门树（`id,name,parentId,children`） | 无 | `platform.read` | `DirectoryController.java:13`、`DirectoryService.java:23-29` |
| 5 | `GET /api/v1/departments/{id}` | 部门详情及成员列表 | 路径 `id` | `platform.read` | `DirectoryController.java:14`、`DirectoryService.java:30-33` |
| 6 | `GET /api/v1/employees` | 人员分页查询 | `page` 默认 1、`pageSize` 默认 20（1–100）、`search` 默认空、`status` 默认空 | `platform.read` | `DirectoryController.java:15`、`DirectoryService.java:34-41` |
| 7 | `GET /api/v1/employees/{id}` | 人员详情 | 路径 `id` | `platform.read` | `DirectoryController.java:16`、`DirectoryService.java:42` |
| 8 | `POST /api/v1/employees` | 创建演示人员 | JSON：`name`、`departmentId`、`position`、`status`（`ACTIVE`/`INACTIVE`），均必填 | `platform.write` | `DirectoryController.java:17-18`、`DirectoryService.java:43-49` |
| 9 | `POST /api/v1/auth/wechat` | 微信登录（仅 production profile） | JSON：`code`（`@NotBlank`，≤256） | `permitAll` | `WechatAuthController.java:16-18,39,43-71`、`ProductionSecurityConfig.java:62` |

`status` 查询过滤与写入约束：`ACTIVE` / `INACTIVE`（`V1__organization.sql:3`、`DirectoryService.java:46`）。`search` 使用 `ILIKE %keyword%` 匹配姓名（`DirectoryService.java:36-37`）。所有组织域 SQL 均带 `WHERE tenant_id = TenantContext.currentTenantId()` 或复合租户外键（`DirectoryService.java:19-48`）。

## 统一响应与错误码

```json
{ "success": true, "code": "OK", "message": "成功", "data": {}, "traceId": "uuid" }
```

| HTTP 状态 | `code` | `message` | 产生位置 |
|----------|--------|----------|---------|
| 200 | `OK` | 成功 | `common/Api.java:10` |
| 400 | `INVALID_ARGUMENT` | 请求参数无效 | `common/Api.java:14`（校验失败、分页越界、非法状态） |
| 401 | `LOGIN_DENIED` | 登录失败或账号尚未开通 | `WechatAuthController.java:78`（微信登录失败） |
| 401 | —（Security 默认空响应） | — | 生产未认证 / audience 或声明校验失败（`ProductionSecurityConfig.java:41,63`） |
| 403 | —（Security 默认空响应） | — | 生产缺少所需 scope，如只读令牌写入（`ProductionSecurityConfig.java:63-65`） |
| 404 | `NOT_FOUND` | 资源不存在 | `common/Api.java:13`（`Api.Missing`） |
| 429 | `RATE_LIMITED` | 登录请求过于频繁，请稍后重试 | `WechatAuthController.java:45-46,72-76`（单实例 120 次/分钟） |
| 500 | `INTERNAL_ERROR` | 服务暂时不可用 | `common/Api.java:15-18`（日志含堆栈，不返回敏感细节） |

追踪标识：`X-Trace-Id` 响应头与响应体 `traceId` 由 `RequestTraceFilter.java:13-16` 注入，服务端日志记录方法、路径、状态码与耗时（`RequestTraceFilter.java:19`）。生产开启 Swagger 关闭（`application-production.yml:8-12`），本地可通过 `http://localhost:8080/swagger-ui/index.html` 查看（`README.md:10`）。

## 共享客户端覆盖范围

`packages/api-client/src/index.ts:9-16` 提供 `health`、`me`、`organization`、`tree`、`department`、`employees`、`employee` 共 7 个 GET 方法；端侧通过 `Transport` 注入鉴权头与错误处理：
- Web：`apps/admin/src/main.tsx:17-23`（`Authorization: Bearer <token>`）。
- 小程序：`apps/miniapp/src/pages/home/index.tsx:39`（微信令牌由 `apps/miniapp/src/auth.ts:6-23` 缓存，提前 30 秒过期）。

未纳入共享客户端：`POST /api/v1/employees`、`POST /api/v1/auth/wechat`（小程序直接调用 `Taro.request`，见 `apps/miniapp/src/auth.ts:13-15`）。

## 环境变量清单

### 后端（`backend/platform-api`）

| 变量 | 默认值 | 说明 | 来源 |
|------|--------|------|------|
| `API_PORT` | `8080` | API 监听端口 | `application.yml:2` |
| `DATABASE_URL` | `jdbc:postgresql://localhost:5432/platform` | JDBC 连接串 | `application.yml:5` |
| `DATABASE_USER` | `platform` | 数据库账号（生产为 `platform_app`） | `application.yml:6`、`compose.yml:32` |
| `POSTGRES_PASSWORD` | 必填 | 本地密码；生产由 `/run/secrets/POSTGRES_PASSWORD` 或 `DB_APP_PASSWORD` 映射提供 | `application.yml:7`、`compose.yml:9,38-39` |
| `OIDC_ISSUER_URI` | 生产必填 | 外部 OIDC issuer，必须是 HTTPS | `application-production.yml:15`、`ProductionSecurityConfig.java:48` |
| `JWT_AUDIENCE` | 生产必填 | 令牌 audience | `application-production.yml:16` |
| `WECHAT_JWT_ISSUER` | 生产必填 | 自签微信令牌 issuer，须与 OIDC issuer 不同且为 HTTPS | `application-production.yml:17`、`ProductionSecurityConfig.java:48` |
| `WECHAT_APP_ID` | 生产必填 | 小程序 AppID | `application-production.yml:18`、`WechatAuthController.java:37` |
| `WECHAT_APP_SECRET` | 生产必填 | 小程序密钥，仅服务端持有 | `application-production.yml:21` |
| `JWT_PRIVATE_KEY_FILE` | `/run/secrets/JWT_PRIVATE_KEY` | PKCS#8 RSA 私钥 PEM | `application-production.yml:19` |
| `JWT_PUBLIC_KEY_FILE` | `/run/secrets/JWT_PUBLIC_KEY` | X.509 RSA 公钥 PEM | `application-production.yml:20` |

### 前端与编排

| 变量 | 适用 | 说明 | 来源 |
|------|------|------|------|
| `POSTGRES_PORT` | 根 `.env` | 本地数据库映射端口，默认 5432；修改时同步 `DATABASE_URL` | `.env.example:2`、`docs/local-development/setup.md:2` |
| `VITE_API_BASE` | Web | 空值走 Vite 代理（`/api` → `localhost:8080`） | `apps/admin/.env.example:1`、`vite.config.ts:7` |
| `VITE_AUTH_MODE` | Web | `oidc` 启用生产登录；否则演示模式 | `apps/admin/src/auth.ts:3` |
| `VITE_OIDC_AUTHORITY` / `VITE_OIDC_CLIENT_ID` / `VITE_OIDC_SCOPE` | Web | OIDC 客户端配置，生产构建时注入 | `apps/admin/src/auth.ts:8-15`、`compose.yml:62-65` |
| `TARO_APP_API_BASE` | 小程序 | 默认 `http://localhost:8080`；生产必须 HTTPS | `apps/miniapp/config/index.ts:4-5` |
| `TARO_APP_AUTH_MODE` | 小程序 | `demo` / `wechat`；`wechat` 触发生产构建脚本 | `apps/miniapp/config/index.ts:3`、`apps/miniapp/package.json:11` |
| `WECHAT_APP_ID` | 小程序构建/账号绑定 | 构建后写入 `project.config.json`；`wechat-identify.py` 也读取 | `scripts/configure-miniapp-production.mjs:2-9` |
| `PUBLIC_DOMAIN` | 生产编排 | Caddy 自动 HTTPS 域名 | `compose.yml:73`、`Caddyfile:1` |
| `OIDC_CLIENT_ID` / `OIDC_SCOPE` | 生产编排 | Web 镜像构建参数 | `compose.yml:64-65` |

生产文件型 secrets 共 5 项，位于 `infra/production/secrets/`：`POSTGRES_PASSWORD`、`DB_APP_PASSWORD`、`WECHAT_APP_SECRET`、`JWT_PRIVATE_KEY`、`JWT_PUBLIC_KEY`（`compose.yml:94-104`、`docs/local-development/production-deployment.md:19-27`）。禁止提交密钥与 `.env`（`.gitignore:5-7,16`）。
