# 领域术语表与常见问题

## 术语表

| 术语 | 含义 | 来源 |
|------|------|------|
| FDE | Forward Deployed Engineering，前沿部署工程；本仓库是多项目研发工作区 | `docs/ai/project-context.md:1`、`README.md:1` |
| DevOS | Agentic DevOS，独立系统；AI 能力中心与自动化工作流不在本阶段范围 | `AGENTS.md:1`、`docs/ai/project-context.md:1` |
| 租户（tenant） | 数据隔离单位，以正整数 `tenant_id` 标识，由服务端从 JWT 声明解析 | `TenantContext.java:9-24`、`V1__organization.sql:1` |
| 组织 / 部门 / 人员 | 演示域三层主数据：organization → department（自引用树）→ employee | `V1__organization.sql:1-3`、`DirectoryService.java:14-17` |
| 演示身份 | 本地固定租户 `1` 与用户 `1`「演示用户」，仅限本地；生产必须替换为可信会话 | `TenantContext.java:14-15`、`DemoIdentityController.java:17`、`README.md:20` |
| OIDC + PKCE | Web 生产登录方式，授权码 + PKCE 公共客户端；回调 `https://域名/auth/callback` | `apps/admin/src/auth.ts:11-16`、`docs/local-development/production-deployment.md:11` |
| scope | 令牌权限声明；读接口需 `platform.read`，写接口需 `platform.write` | `ProductionSecurityConfig.java:63-65`、`apps/admin/src/auth.ts:14` |
| audience | 令牌目标受众 `JWT_AUDIENCE`，生产校验必须匹配 | `ProductionSecurityConfig.java:33-43`、`application-production.yml:16` |
| issuer | 令牌签发方；外部 OIDC issuer 与自签微信 issuer 必须互异且均为 HTTPS | `ProductionSecurityConfig.java:48-51`、`docs/local-development/production-deployment.md:17` |
| `wechat_identity` | 微信 OpenID → 租户/用户/显示名的受控绑定表；仅已开通账号可登录 | `V3__wechat_identity.sql:1-9`、`WechatAuthController.java:59-61` |
| traceId | 请求链路 ID，写入 MDC、`X-Trace-Id` 响应头与响应体 `traceId` | `RequestTraceFilter.java:13-16`、`Api.java:8-9` |
| Envelope | 统一响应结构 `success/code/message/data/traceId` | `common/Api.java:8`、`packages/types/src/index.ts:1` |
| workspace 协议 | pnpm 本地包引用 `workspace:*`，应用直接编译共享包 TS 源码 | `apps/admin/package.json:13-17`、`docs/acceptance/phase-1.md:24` |
| `VITE_AUTH_MODE` / `TARO_APP_AUTH_MODE` | 前端认证模式开关：Web 为 `demo`/`oidc`，小程序为 `demo`/`wechat` | `apps/admin/src/auth.ts:3`、`apps/miniapp/config/index.ts:3` |
| shadcn/ui | Web 管理后台 UI 组件库，New York 注册表，组件源码入库于 `apps/admin/src/components/ui`，基于 Radix UI、Tailwind CSS、Lucide | `ADR-0003:5-7`、`apps/admin/package.json:18-26` |
| Taroify | 微信小程序 UI 组件库，固定 `@taroify/core@1.1.0`，按组件引入样式并通过 ConfigProvider 设主题 | `ADR-0003:9`、`apps/miniapp/package.json:19` |

## 常见问题（FAQ）

| 问题 | 排查与处理 | 来源 |
|------|-----------|------|
| 本地数据库连接失败 | 先 `docker compose ps` 检查 PostgreSQL 容器健康，再确认 `.env` 已导出（`set -a; source .env; set +a`）及 `DATABASE_URL` / `POSTGRES_PASSWORD` 一致 | `docs/local-development/setup.md:2-3` |
| 端口冲突 | 默认 PostgreSQL 5432、API 8080、Web 5173；修改 `POSTGRES_PORT` 时同步修改 `DATABASE_URL`，并检查占用进程 | `docs/local-development/setup.md:2-3`、`README.md:5` |
| 小程序真机请求失败 | 将 `TARO_APP_API_BASE` 设为设备可访问地址，在微信开发者工具配置合法域名，并允许本地调试请求 | `README.md:11`、`docs/local-development/setup.md:3` |
| 游客 AppID 提示部分微信接口为模拟返回 | 属正常现象；正式预览需在微信开发者工具配置有权限的 AppID，真机网络与域名还需发布前验证 | `README.md:11`、`docs/local-development/setup.md:8`、`docs/acceptance/dual-ui.md:11` |
| 微信登录返回 401「登录失败或账号尚未开通」 | 检查 `wechat_identity` 是否已绑定该 AppID 下的 OpenID 且 `enabled=true`；`wx.login` code 一次性且有时效 | `WechatAuthController.java:53-61`、`docs/local-development/production-deployment.md:53` |
| 微信登录返回 429 | 单实例限流 120 次/分钟；正式流量需额外在网关或 WAF 配置分来源限流 | `WechatAuthController.java:45-46,72-76`、`docs/local-development/production-deployment.md:41` |
| Turborepo 提示共享包无构建产物 | 预期行为；共享包由应用构建时直接编译 TypeScript 源码，无需单独产物 | `docs/acceptance/phase-1.md:24` |
| Maven 测试输出 Mockito 动态代理警告 / 游客模式警告 | 已知非阻断警告；第一阶段验收以调试器 0 个错误为准 | `docs/acceptance/phase-1.md:18,24` |
| 生产镜像构建因 Docker Hub 连接超时失败 | 需在可访问镜像仓库的服务器或 CI 环境执行完整镜像构建及 HTTPS 联调 | `docs/acceptance/production-deployment.md:9` |
| 备份恢复后应用读不到新库 | 恢复脚本只创建 `restore_` 前缀新库；切换需修改 API 的 `DATABASE_URL` 并确认角色权限，且维护窗口内暂停写入 | `docs/local-development/production-deployment.md:73` |
| 误执行 `docker compose down -v` | 会删除数据卷导致数据丢失；严禁在含生产数据的编排上执行 | `docs/local-development/production-deployment.md:79` |
| Swagger UI 访问不到 | 仅本地/非 production profile 开放；生产 `application-production.yml:8-12` 显式关闭 | `README.md:10`、`application-production.yml:8-12` |
