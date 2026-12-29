# 工程协作规范
本仓库是 FDE 多项目开发工程。组织人员管理是首个演示项目，Agentic DevOS 独立运行。

## 目录与依赖
- apps/admin 为 Web，apps/miniapp 为微信小程序。各端独立维护页面和生命周期。
- packages 提供类型、API、校验和纯业务逻辑。优先复用现有能力，禁止应用间直接引用。
- backend/platform-api 按领域组织模块化单体。数据库变更通过 Flyway 迁移。
- docs 维护架构、决策、规范和验收记录。修改前阅读相关文档及局部 AGENTS.md。

## 工程规则
使用固定版本和 workspace 依赖。TypeScript 开启 strict，避免 any。页面负责展示与交互，请求通过 api-client。后端 Controller 校验输入，Service 管理事务和业务规则，数据查询必须包含租户条件。使用服务端可信身份解析租户，演示身份仅限本地。错误对用户提供清晰提示，日志保留追踪信息并排除凭据。

## 变更与验证
先阅读相关代码，控制修改范围。跨包变更检查所有使用方。运行 pnpm lint、pnpm typecheck、pnpm test、pnpm build 和后端 ./mvnw test，报告实际结果和风险。禁止提交 .env、密钥和真实个人信息。破坏性操作和范围扩大需获得确认。重要决策写入 docs/decisions。
