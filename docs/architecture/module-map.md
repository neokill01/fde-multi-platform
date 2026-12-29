# 模块职责表与技术栈清单

> 依据：仓库 `main` @ `aadfe64` 代码扫描，核对日期 2026-12-29。每条结论标注来源（文件路径 + 行号）。代码与文档冲突时以本表为准。

## 系统分层与请求链路

```
Web (apps/admin)          微信小程序 (apps/miniapp)
      │                           │
      └────► @fde/* 共享包 ◄──────┘      # 类型、校验、API Client、纯业务逻辑
                    │ HTTP /api/v1
                    ▼
     Spring Boot 模块化单体 (backend/platform-api)
      ├─ config        # 安全链、Trace 过滤器
      ├─ common        # 统一响应与异常处理
      ├─ modules/tenant         # 租户身份解析
      ├─ modules/identity       # 演示身份、微信登录
      └─ modules/organization   # 组织/部门/人员
                    │ JDBC
                    ▼
          PostgreSQL 16.10 + Flyway 迁移
```

来源：`docs/architecture/overview.md:1`、`pnpm-workspace.yaml:1-3`、`backend/platform-api/src/main/java/com/example/platform/`。

## 前端工作区模块（pnpm Workspace）

| 模块 | 职责 | 关键入口 | 来源 |
|------|------|---------|------|
| `apps/admin` | React Web 管理控制台：登录、工作台、组织架构、人员管理、服务状态；OIDC 授权码 + PKCE | `src/main.tsx:1`、`src/auth.ts:1` | `apps/admin/package.json:1-34` |
| `apps/miniapp` | Taro 4 微信小程序，单页多屏（登录/工作台/组织树/人员/部门详情/个人中心）；演示或微信登录 | `src/app.config.ts:1`、`src/pages/home/index.tsx:1`、`src/auth.ts:1` | `apps/miniapp/package.json:1-37` |
| `@fde/types` | 跨端共享 TS 接口：`Envelope`、`Page`、`Employee`、`Department`、`DepartmentDetail`、`Organization`、`User` | `src/index.ts:1-7` | `packages/types/package.json` |
| `@fde/schemas` | 分页参数校验 `parsePagination` | `src/index.ts:1-4` | `packages/schemas/package.json` |
| `@fde/api-client` | 共享 REST 客户端 `createClient`，封装 7 个 GET 方法；传输层由各端注入 | `src/index.ts:3-16` | `packages/api-client/package.json` |
| `@fde/business` | 纯业务逻辑 `flattenDepartments` | `src/index.ts:1-4` | `packages/business/package.json` |
| `@fde/utils` | 纯工具 `pageCount` | `src/index.ts:1` | `packages/utils/package.json` |

依赖规则（`AGENTS.md:6`）：应用可依赖共享包，**禁止应用间直接引用**；共享包不得引用应用（`docs/ai/architecture.md:1`）。所有共享包以 `workspace:*` 声明并在构建时由应用直接编译 TypeScript 源码（`docs/acceptance/phase-1.md:24`）。

## 后端模块（Java 模块化单体）

| 包 / 类 | 职责 | 关键行为 | 来源 |
|---------|------|---------|------|
| `PlatformApplication` | 应用入口 | Spring Boot 启动 | `PlatformApplication.java:4-7` |
| `common.Api` | 统一响应 `Response<T>`、全局异常处理 | 成功 `OK`；404 `NOT_FOUND`、400 `INVALID_ARGUMENT`、500 `INTERNAL_ERROR`；`traceId` 取自 MDC | `common/Api.java:7-21` |
| `config.RequestTraceFilter` | 请求链路追踪 | 生成 UUID `traceId` 写入 MDC 与 `X-Trace-Id` 响应头，记录方法与耗时 | `config/RequestTraceFilter.java:9-23` |
| `config.LocalSecurityConfig` | 非生产安全链（`@Profile("!production")`） | 关闭 CSRF，放行全部请求 | `config/LocalSecurityConfig.java:7-14` |
| `config.ProductionSecurityConfig` | 生产安全链（`@Profile("production")`） | OIDC + 微信双 issuer JWT 解析；校验 HTTPS、issuer 互异、audience、正整数 `tenant_id`/`user_id`、非空 `name`、过期时间；GET 需 `SCOPE_platform.read`，POST 需 `SCOPE_platform.write` | `config/ProductionSecurityConfig.java:20-73` |
| `modules/tenant.TenantContext` | 租户身份解析 | 从 JWT `tenant_id` 声明读取；无 JWT 时仅本地回退为 `1L` | `modules/tenant/TenantContext.java:6-25` |
| `modules/identity.DemoIdentityController` | 当前用户 | 生产从 JWT 读取 `user_id`/`name` 与组织 ID；本地返回演示用户 | `modules/identity/DemoIdentityController.java:11-21` |
| `modules/identity.WechatAuthController` | 微信登录（仅 `@Profile("production")`） | `wx.login` code 换 openid → 查 `wechat_identity` → 签发 15 分钟只读 JWT；单实例限流 120 次/分钟 | `modules/identity/WechatAuthController.java:16-80` |
| `modules/organization.DirectoryController` | 组织域 REST 入口 | 7 个端点：健康检查、当前组织、部门树、部门详情、人员分页、人员详情、创建人员 | `modules/organization/DirectoryController.java:7-19` |
| `modules/organization.DirectoryService` | 组织域业务与事务 | 所有 SQL 均带 `tenant_id` 条件；分页校验 `1<=pageSize<=100`；创建人员时校验部门归属与 `ACTIVE`/`INACTIVE` 状态 | `modules/organization/DirectoryService.java:7-50` |

> 后端路径前缀统一省略，完整路径见 [接口清单](api-catalog.md)。

## 技术栈与固定版本

| 层 | 组件与版本 | 依据 |
|----|-----------|------|
| 前端构建 | Node `24.23.0`、pnpm `10.11.0`、Turborepo `2.5.4`、TypeScript `5.8.3`、ESLint `8.57.1` | `.nvmrc:1`、`package.json:4-25` |
| Web | React `18.3.1`、Vite `6.3.5`、Tailwind CSS `4.3.5`、Radix UI `1.10.1`、Lucide `1.96.0`、shadcn/ui（New York 注册表，组件源码入库）、`oidc-client-ts` `3.5.0` | `apps/admin/package.json:12-33`、`docs/decisions/ADR-0003-web-miniapp-ui.md:7` |
| 小程序 | Taro `4.1.9`、React `18.3.1`、`@taroify/core` `1.1.0`、Webpack `5.91.0`、Less `4.2.2` | `apps/miniapp/package.json:13-36`、`docs/decisions/ADR-0003-web-miniapp-ui.md:9` |
| 后端 | Java 21、Spring Boot `3.5.7`、Maven `3.9.9`（通过 `./mvnw`）、JDBC、Spring Security OAuth2 Resource Server、springdoc OpenAPI `2.8.13`、Flyway、PostgreSQL Driver | `pom.xml:3-16`、`infra/production/Dockerfile.api:1` |
| 数据存储 | PostgreSQL `16.10`；Redis `7.4.5` 为 `optional` profile | `docker-compose.yml:3-23` |
| 生产设施 | Caddy `2.10.2-alpine`、Nginx `1.28.0-alpine`、systemd 定时备份 | `infra/production/compose.yml:70`、`infra/production/Dockerfile.web:17` |

## 辅助脚本清单

| 脚本 | 用途 | 来源 |
|------|------|------|
| `scripts/configure-miniapp-production.mjs` | 构建后校验并写入正式 `WECHAT_APP_ID`，开启 `urlCheck` | `scripts/configure-miniapp-production.mjs:1-11` |
| `scripts/wechat-identify.py` | 受控终端用一次性 `wx.login` code 换取 OpenID，辅助开通微信账号绑定 | `scripts/wechat-identify.py:1-12`、`docs/local-development/production-deployment.md:53` |
| `scripts/generate-miniapp-icons.py` | 用标准库生成小程序本地线条图标 PNG，避免远程字体依赖 | `scripts/generate-miniapp-icons.py:1-10` |

## 已知缺口（事实与推断分离）

- **事实**：`@fde/api-client` 仅封装 7 个 GET 方法，未包含 `POST /api/v1/employees` 与 `POST /api/v1/auth/wechat`；后者由小程序 `src/auth.ts:13-15` 直接调用 `Taro.request`。
- **事实**：Redis compose profile 存在，但代码库无 Redis 客户端依赖或调用，当前未接入缓存。
- **推断，待确认**：`POST /api/v1/employees` 似乎仅供联调/演示创建数据（见 `docs/local-development/setup.md:6`、`docs/acceptance/phase-1.md:9`），生产端是否需要开放写入能力需业务方确认；当前生产安全链对 POST `/api/v1/**` 要求 `SCOPE_platform.write`（`ProductionSecurityConfig.java:64`）。
