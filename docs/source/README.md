# 原始文档溯源库

> 本目录只存放**外部原始文档只读原件**与溯源索引，不改写原件正文。工程当前事实以代码与本知识库其他文档为准。

## 原件登记

| 项目 | 值 |
|------|---|
| 文件名 | `FDE_多项目开发工程_工程建设与本地搭建实施文档_V1.1.docx` |
| 原件标题 | FDE 多项目开发工程（FDE Engineering Workspace）· 工程建设与本地搭建实施文档 |
| 文件名版本 / 封面版本 | 文件名标 **V1.1**；封面第 3 段标 **V1.0 \| 工程初始化与 Demo 验证阶段**（溯源差异，未修改原件） |
| 来源路径 | `/Users/neo/.codex/attachments/1fe66a87-5fe6-4524-aa7c-16fcd97e0d95/` |
| 归档路径 | `docs/source/FDE_多项目开发工程_工程建设与本地搭建实施文档_V1.1.docx` |
| 归档日期 | 2026-12-29 |
| 文件大小 | 52 KB（328 个内容块、316 段、12 张表） |
| SHA-256 | `18bbd5babbf488ff331d344a83b10114a2a69808ed127e0693c43385ed0cdb0f` |
| 校验结果 | 来源文件与归档副本哈希完全一致 |

## 章节大纲（原件）

| 章节 | 主题 |
|------|------|
| 文档说明 | 定位、阶段边界、项目属性表、命名约定 |
| 1 | 第一阶段目标与范围（建设目标 / 暂不建设 / 完成定义） |
| 2 | 总体技术架构（架构视图 / 原则 / 技术选型表） |
| 3 | Monorepo 工程设计（目录结构 / 职责 / Workspace 约定 / AI 编码指导文档） |
| 4 | 前端工程建设（Taro 小程序 / React+Vite Web / 共享代码边界 / 规范） |
| 5 | Java 后端工程设计（模块化单体 / 分层职责 / 基础能力 / 多租户预留） |
| 6 | 数据库与本地基础设施（PostgreSQL / Redis / Docker Compose 示例） |
| 7 | API 设计与前后端联调（约定 / 第一批 7 个接口 / 联调顺序） |
| 8 | 本地开发环境搭建（必备软件 / 安装 / 数据库 / 后端 / Web / 小程序 / 根脚本） |
| 9 | 小程序 Demo 需求与页面说明（7 个页面） |
| 10 | 质量、测试与工程约束（最低测试要求 / Git 与提交） |
| 11 | 分阶段实施计划与验收（P0–P6 / 最终验收清单） |
| 12 | 文档与交付物管理（8 类文档建议路径与维护时机） |
| 13 | 后续扩展方向（不属当前交付范围） |
| 附录 A / B | 启动问题排查 / 仓库初始化待确认参数 |

## 原件与当前工程对照（交叉校验结论）

### 已落实（与原件设计一致）

| 原件条款 | 当前工程事实 | 来源 |
|---------|-------------|------|
| 3.1 建议目录结构 | 完全一致：`apps/miniapp|admin`、`packages/types|api-client|utils|schemas|business`、`backend/platform-api`、`database/init|seed`、`infra/docker`、`docs/*` | `pnpm-workspace.yaml:1-3`、仓库目录 |
| 3.4 AI 编码指导文档 | `CLAUDE.md` 为 `@AGENTS.md`；`docs/ai/` 三篇齐备 | `CLAUDE.md:1`、`docs/ai/` |
| 8.7 建议根目录脚本 | `dev:admin`、`dev:miniapp`、`build`、`lint`、`typecheck` 一致，另增 `test` | `package.json:9-16` |
| 7.2 第一批 7 个接口 | 全部实现于 `DirectoryController` 与 `DemoIdentityController` | `DirectoryController.java:11-18`、`DemoIdentityController.java:16` |
| 9 小程序 Demo 7 页面 | 单页多屏实现登录/工作台/组织架构/部门详情/人员列表/人员详情/个人中心 | `apps/miniapp/src/pages/home/index.tsx:45` |
| 12 文档路径规划 | 8 类建议路径全部沿用 | `docs/`、`README.md` |
| 2.3 技术选型 | Taro 4、React+Vite、pnpm Workspace、Turborepo、Spring Boot、Maven、PostgreSQL、Flyway、Springdoc、Docker Compose 均落地并固定版本 | `module-map.md` 技术栈清单 |

### 已演进（以当前代码 / ADR 为准）

| 原件条款 | 当前工程事实 | 溯源说明 |
|---------|-------------|---------|
| 4.2「UI 组件库可在初始化时选定并记录 ADR」、附录 B「Web UI 组件库待确认」 | Web = shadcn/ui，小程序 = Taroify `@taroify/core@1.1.0` | 经 `ADR-0002`（NutUI，已废弃）→ `ADR-0003` 定案 |
| 5.1 后端建议 `infrastructure/` 与 `modules/employee/` 包 | 实际无上述两包；组织/部门/人员统一在 `modules/organization`，另有 `modules/identity`、`modules/tenant`、`config`、`common` | 见 [模块职责表](../architecture/module-map.md) |
| 6.3 Compose 示例 `postgres:16` / `redis:7`，无健康检查 | 固定 `postgres:16.10` / `redis:7.4.5`，已补齐健康检查与 optional profile | `docker-compose.yml:3-23` |
| 7.2 仅 7 个只读接口 | 新增 `POST /api/v1/employees`（演示创建）与 `POST /api/v1/auth/wechat`（生产微信登录），共 9 个 | [接口清单](../architecture/api-catalog.md) |
| 1.2「暂不展开生产级部署架构」 | 已建成 OIDC + 微信双身份、Caddy HTTPS、文件型 secrets、备份恢复等生产编排 | `infra/production/`、`docs/local-development/production-deployment.md` |
| 1.2「暂不建设知识库」 | 本工程知识库正在建设，原件仅作历史基线溯源 | `docs/INDEX.md`、`docs/governance/health-check.md` |

### 原件中的待确认项与现状

| 附录 B 参数 | 原件状态 | 当前状态 |
|------------|---------|---------|
| Node.js / pnpm / JDK / Spring Boot / PostgreSQL | 初始化时锁定 | 已锁定：24.23.0 / 10.11.0 / 21 / 3.5.7 / 16.10 |
| GitHub 仓库 | 待确认 | 已接入 `origin/main`（提交 `aadfe64`） |
| Web UI 组件库 | 待确认 | 已定案（ADR-0003） |
| API 请求库 | 待确认 | 已定案：`@fde/api-client`（共享 `fetch` / 端侧 `Transport`） |

## 使用规则

1. **只读**：原件不修改、不转写、不拆分为多份；需要引用时按「原件第 X 章 / 块」标注，并链接到本目录文件。
2. **冲突处理**：原件与代码冲突时**以代码为准**，按上表「已演进」记录差异；不要把 V1.0/V1.1 的设计意图当作现行约束。
3. **新增原件**：后续若有 V1.2 或其他规格书，直接放入本目录并在上表追加登记（文件名、SHA-256、归档日期、与现行工程的差异）。
