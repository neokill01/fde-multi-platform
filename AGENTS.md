# 工程协作规范
本仓库是 FDE 多项目开发工程。组织人员管理是首个演示项目，Agentic DevOS 独立运行。

## 目录与依赖
- apps/admin 为 Web，apps/miniapp 为微信小程序。各端独立维护页面和生命周期。
- packages 提供类型、API、校验和纯业务逻辑。优先复用现有能力，禁止应用间直接引用。
- backend/platform-api 按领域组织模块化单体。数据库变更通过 Flyway 迁移。
- docs 维护架构、决策、规范和验收记录。修改前阅读相关文档及局部 AGENTS.md。

## 工程规则
使用固定版本和 workspace 依赖。TypeScript 开启 strict，避免 any。UI 组件库固定为：Web 使用 shadcn/ui，微信小程序使用 Taroify（`@taroify/core@1.1.0`），不得混用或新增第二套组件库，变更须新增 ADR。页面负责展示与交互，请求通过 api-client。后端 Controller 校验输入，Service 管理事务和业务规则，数据查询必须包含租户条件。使用服务端可信身份解析租户，演示身份仅限本地。错误对用户提供清晰提示，日志保留追踪信息并排除凭据。

## Web shadcn/ui 开发
- 使用仓库内 `.agents/skills/shadcn` 技能。以 `apps/admin/components.json` 为准，复用已有组件和主题。
- 在 `apps/admin` 目录执行 `pnpm dlx shadcn@latest info --json` 获取项目配置，使用 `docs` 查询组件文档。

## Taroify 开发
- 修改小程序 Taroify 代码前，先阅读 [Agent 指南](https://taroify.com/agents/index.md)和[官方技能说明](https://raw.githubusercontent.com/mallfoundry/taroify/main/packages/cli/skills/taroify/SKILL.md)。
- 优先使用可用的 `taroify_*` MCP 工具查询组件。没有该工具时，使用仓库固定版本的 `pnpm exec taroify`。查询 Props、事件、子组件和示例后再编码，程序化查询使用 `--format json`。
- 定制主题前查询 `token`，优先使用公开的 ConfigProvider 配置和 CSS 变量。区分 Taroify Props 与微信端原生能力。

## 本地环境与 Agent
- 搭建或启动环境时先阅读 [Agent 搭建指南](docs/local-development/agent-onboarding.md)，优先使用 Docker 辅助脚本。
- 主动执行已授权的检查、安装、启动和验证。系统授权、账号登录、许可和重启由用户配合。保留已有数据，不输出凭据。

## 变更与验证
先阅读相关代码，控制修改范围。跨包变更检查所有使用方。运行 pnpm lint、pnpm typecheck、pnpm test、pnpm build 和后端 ./mvnw test，报告实际结果和风险。禁止提交 .env、密钥和真实个人信息。破坏性操作和范围扩大需获得确认。重要决策写入 docs/decisions。

## AI 分支与提交约束（红线）
- **禁止在 `main` 分支直接提交或推送**，包括代码、文档、配置与迁移脚本；AI 不得执行面向 `main` 的 `git commit`、`git push` 或合入操作。
- 任何变更必须先基于最新 `main` 创建独立功能分支（如 `feat/...`、`fix/...`、`docs/...`），在分支上完成修改与验证。
- 变更必须通过 **Pull Request** 合入 `main`：PR 描述写明变更范围、实际执行的验证命令及结果、遗留风险与数据库迁移影响，等待人工评审与合并。
- 未经人工批准，不得使用强制推送、绕过评审或自动合并到 `main`；任务完成以 PR 创建为准，不以本地提交为准。
