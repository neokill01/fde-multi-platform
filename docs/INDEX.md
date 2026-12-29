# FDE 多项目开发工程 · 知识库索引

> 最后更新：2026-12-29 ｜ 依据：仓库 `main` @ `8719f45`（2026-12-29 复核） ｜ 维护规范：[知识库治理](governance/health-check.md) ｜ 下次体检：2027-03-29（季度）

## 一句话认识本工程

pnpm Workspace + Turborepo 管理 React Web 与 Taro 微信小程序，两端共享 TypeScript 契约/API Client，通过 REST 访问 Java 21 / Spring Boot 3.5.7 模块化单体，数据落在 PostgreSQL 16.10，Flyway 管理迁移。首个演示域是「组织与人员管理」；FDE 指 Forward Deployed Engineering。

## 按目的找文档

| 目的 | 入口文档 | 说明 |
|------|---------|------|
| 从零启动、跑通检查 | [README.md](../README.md) → [本地搭建](local-development/setup.md) | 端口、环境变量、启动顺序、版本清单 |
| 理解系统结构与职责 | [总体架构](architecture/overview.md) → [模块职责表](architecture/module-map.md) | 分层、模块边界、共享依赖、技术栈 |
| 查接口、参数、权限 | [接口清单](architecture/api-catalog.md) | 9 个 REST 端点、统一响应、权限矩阵、环境变量 |
| 查表结构与字段 | [数据字典](architecture/data-dictionary.md) | 4 张表、字段、租户外键约束、Flyway 配置 |
| 查术语、排障 | [术语表与 FAQ](architecture/glossary.md) | 领域术语、本地与生产常见问题 |
| 查技术决策与演进 | `docs/decisions/ADR-0001..0003` | **以 [ADR-0003](decisions/ADR-0003-web-miniapp-ui.md) 为准** |
| 查前端 / 后端 / 数据库约束 | [前端规范](frontend/standards.md)、[后端规范](backend/standards.md)、[数据库规范](database/standards.md) | 编码与分层红线 |
| 查生产部署与运维 | [生产部署与运维](local-development/production-deployment.md) | OIDC/微信身份、密钥、备份恢复、发布 |
| 查验收结论与遗留风险 | [第一阶段验收](acceptance/phase-1.md)、[双端界面验收](acceptance/dual-ui.md)、[生产部署验收](acceptance/production-deployment.md) | 已验证项与待人工验证项 |
| 查知识库体检与治理 | [知识库体检与治理](governance/health-check.md) | 诊断结论、不一致清单、命名与迁移规范 |
| 查原始规格与溯源 | [原始文档溯源库](source/README.md) | V1.1 实施文档只读原件、SHA-256、与现行工程对照 |

## 新人 30 分钟上手路径

1. 读 [README.md](../README.md) 与 [本地搭建](local-development/setup.md)，确认本机版本：Node 24.23.0、pnpm 10.11.0、JDK 21、PostgreSQL 16.10。
2. 读 [模块职责表](architecture/module-map.md) 与 [接口清单](architecture/api-catalog.md)，建立「端 → 共享包 → API → DB」的整体链路认知。
3. 按 README 启动数据库、后端、Web；读 [小程序演示](local-development/miniapp-demo.md) 后启动小程序。
4. 读 [AGENTS.md](../AGENTS.md) 与三份技术规范，再动手改代码。
5. 提交前执行 `pnpm lint && pnpm typecheck && pnpm test && pnpm build`，后端执行 `./mvnw test`。

## 目录准入标准

| 目录 | 放什么 | 不放什么 |
|------|--------|---------|
| `architecture/` | 架构事实层：模块职责、接口清单、数据字典、术语表、FAQ | 决策理由与备选方案（放 `decisions/`） |
| `decisions/` | ADR，一份决策一个文件，按 `ADR-NNNN` 递增 | 已废弃决策的正文改写（只在新 ADR 中声明替代关系） |
| `frontend/`、`backend/`、`database/` | 各层编码与工程约定 | 具体接口清单与表字典（放 `architecture/`） |
| `local-development/` | 本地搭建、演示操作、生产运维操作手册 | 某次上线/验收的结果记录（放 `acceptance/`） |
| `acceptance/` | 阶段验收结果与遗留风险，按时间命名 | 可复用的操作步骤（放 `local-development/`） |
| `ai/` | 工程对 AI/研发流程的上下文约束（当前 3 篇为摘要，已确认不合并） | 与代码事实冲突的陈旧描述 |
| `governance/` | 知识库体检、命名与维护规范 | 业务或技术文档 |
| `source/` | 外部原始规格文档只读原件与溯源索引 | 现行架构、规范或决策正文（放对应目录） |

## 阅读时的已知提示

- **ADR 状态**：`ADR-0001`（Web 原生组件部分）与 `ADR-0002`（NutUI 选型）均已在正文标注被 `ADR-0003` 替代；现行双端 UI 为 **Web = shadcn/ui、小程序 = Taroify**，以 [ADR-0003](decisions/ADR-0003-web-miniapp-ui.md) 与 [前端规范](frontend/standards.md) 为准。
- **安全边界**：本地演示身份固定为租户 `1`（`TenantContext.java:15`）；生产必须启用 OIDC / 微信登录并通过跨租户测试，详见 [生产部署与运维](local-development/production-deployment.md)。
- **同名不同职**：`local-development/production-deployment.md` 是操作手册，`acceptance/production-deployment.md` 是验收记录，查询时按目的区分。
- **溯源原件**：`source/` 中的建设实施文档为第一阶段历史基线（文件名 V1.1、封面 V1.0），组件库、后端包结构、接口数量与生产部署已演进；冲突时以现行代码与 ADR-0003 为准，详见 [溯源对照](source/README.md)。
