# 知识库体检报告与治理规范

> 体检日期：2026-12-29 ｜ 依据：仓库 `main` @ `aadfe64` 全量盘点与代码交叉核对（2026-12-29 复核至 `8719f45`） ｜ 下次体检：2027-03-29

## 一、结论（先给结果）

工程代码约 1490 行（TS/TSX/Java/SQL），文档共 21 篇 Markdown / 273 行，其中 `docs/` 下 16 篇 / 230 行、**8 篇仅 2 行占位（占 50%）**。主要问题不是「乱」，而是**工程事实层过薄**：模块职责、接口清单、数据字典、术语表、FAQ 在文档中缺失或散落在一句话里，另有 4 处文档与代码不一致。

建议：**保留现有目录结构，不推倒重来**；补齐工程事实层与首页索引（已完成 6 篇新增文档），4 处不一致项已于 2026-12-29 全部定点修订闭环，2 项待确认处置已明确「不改名、不合并」，后续新建文件按统一命名与准入规则执行。

## 二、盘点结果

| 维度 | 数量 | 说明 |
|------|------|------|
| Markdown 文档 | 21 篇 / 273 行 | `docs/` 16 篇 230 行；根目录 README 24、AGENTS 14、CLAUDE 1；`database/README` 2、`infra/docker/README` 2 |
| 2 行占位文档 | 8 篇 | `docs/ai/` 3 篇、`docs/architecture/overview.md`、`docs/backend/standards.md`、`docs/database/standards.md`、`docs/decisions/ADR-0001-stack.md`、`docs/local-development/miniapp-demo.md` |
| 前端工作区 | 2 应用 + 5 共享包 | `apps/admin`、`apps/miniapp`；`@fde/types|schemas|api-client|business|utils` |
| 后端 | 13 个主类 + 3 个测试 + 3 个 SQL 迁移 | `backend/platform-api` |
| 接口与数据表 | 9 个 REST 端点、4 张表 | `DirectoryController` 7 + `DemoIdentityController` 1 + `WechatAuthController` 1 |
| 生产设施与脚本 | 13 个生产配置文件、3 个脚本 | `infra/production/`、`scripts/` |

## 三、问题清单（按影响面排序）

### P1 文档与代码不一致（4 项，✅ 已全部修订闭环）

| 文档 | 原文档描述 | 代码现状（事实） | 处理结果 |
|------|-----------|-----------------|---------|
| `docs/decisions/ADR-0001-stack.md:1` | 「Web 使用原生 HTML 和 CSS，避免引入组件库依赖」 | Web 已引入 shadcn/ui、Radix UI、Tailwind CSS（`apps/admin/package.json:18-26`、`ADR-0003:5-7`） | ✅ 已处理（2026-12-29）：顶部补「部分已被 ADR-0003 替代」标注，保留历史原文 |
| `docs/local-development/setup.md:6` | 接口清单仅概括描述，未列具体路径与微信登录 | 共 9 个端点，含 `POST /api/v1/auth/wechat`（`WechatAuthController.java:43`） | ✅ 已处理（2026-12-29）：补指向 [接口清单](../architecture/api-catalog.md) 的链接，原句保留为摘要 |
| `docs/backend/standards.md:1` | 「统一响应包含 success/code/message/data/traceId」未说明例外 | 401/403 由 Spring Security 返回空响应；429 返回 `RATE_LIMITED`（`WechatAuthController.java:45-46`、`ProductionSecurityConfig.java:60-66`） | ✅ 已处理（2026-12-29）：补错误响应例外与 traceId 来源说明 |
| `docs/architecture/overview.md:1` | 「Redis 为可选服务」 | compose 存在 `optional` profile，但代码无 Redis 客户端依赖与调用（`docker-compose.yml:15-23`） | ✅ 已处理（2026-12-29）：补注「当前代码未接入缓存」 |

> 另有适用范围提示：`README.md:10` 的 Swagger UI 地址仅非生产可用（`application-production.yml:8-12` 关闭），已在 [接口清单](../architecture/api-catalog.md) 与 [FAQ](../architecture/glossary.md) 中标注。

### P2 工程知识七件套缺口（本轮已补齐 5 件）

| 条目 | 原状态 | 本轮产出 |
|------|--------|---------|
| 架构概览 | 2 行摘要 | 保留摘要，新增 [模块职责表](../architecture/module-map.md) |
| 模块职责表 | 缺失 | [module-map.md](../architecture/module-map.md)（含技术栈版本、脚本清单） |
| 接口清单 | 散落于 setup.md | [api-catalog.md](../architecture/api-catalog.md)（含权限矩阵、环境变量表） |
| 数据字典 | 缺失 | [data-dictionary.md](../architecture/data-dictionary.md) |
| 术语表 / FAQ | 缺失 | [glossary.md](../architecture/glossary.md) |
| 决策记录 | 3 篇 ADR | 保留，状态提示见 [INDEX.md](../INDEX.md) |
| 启动指南 | 已有 | `README.md` + `docs/local-development/setup.md`，未改动 |

### P3 分类交叉与内容重复（3 处，局部收敛）

| 现象 | 位置 | 处理建议 |
|------|------|---------|
| 同名不同职 | `local-development/production-deployment.md`（操作手册 93 行）与 `acceptance/production-deployment.md`（验收记录 9 行） | 保持两份、不合并（职责不同），在 INDEX 标明差异；后续验收文件统一加日期前缀 |
| 主题规范分散 | `docs/frontend/standards.md:4-8` 与 `ADR-0003:11-15` 均描述主题色与组件库 | 规范文件保留可执行约束，ADR 保留决策与备选对比，互相不重复全文 |
| 启动步骤重复 | `README.md:4-14` 与 `docs/local-development/setup.md:1-8` | README 作快速入口，setup.md 作完整参数与版本明细，维持现有分工 |

### P4 检索与治理缺口（本轮已补齐）

- 原 21 篇文档无目录索引与维护规范；`AGENTS.md:7` 要求「阅读相关文档及局部 AGENTS.md」，但仓库中并无局部 AGENTS.md。本轮新增 [INDEX.md](../INDEX.md) 作为唯一导航入口，并定义下方维护规范。

## 四、命名与元数据规范

存量 21 篇 < 50 篇，**不引入标签层，不强行给已有文件加日期前缀**（避免破坏 ADR 编号与既有引用）。规范仅对**新增文件**与**后续修订**生效。

| 文件类型 | 命名格式 | ✅ 正确 | ❌ 错误 |
|---------|---------|--------|--------|
| 验收 / 体检 / 会议记录 | `YYYYMMDD-主题.md` | `20270401-生产部署验收.md` | `验收记录.md`、`验收记录最终版.md` |
| 决策记录 | `ADR-NNNN-主题.md`，编号递增不复用 | `ADR-0004-api-版本策略.md` | `关于API的新决定.md` |
| 规范 / 手册 | 语义名，置于对应目录 | `frontend/standards.md`、`local-development/production-deployment.md` | `前端规范-最新版-2027.md` |
| 归档文件 | 移入 `99-归档/` 或文件名加 `-ARCHIVED` | `ADR-0002-miniapp-ui.md`（正文标替代状态） | 直接删除历史决策 |

元数据：每篇文档首部保留一行「依据 / 最后更新 / 维护人（或来源提交）」；工程事实层结论标注 `文件路径:行号`；推断性内容标注「推断，待确认」。

## 五、目录准入与维护流程

| 动作 | 执行规则 |
|------|---------|
| 新增文档 | 先对照 [INDEX.md](../INDEX.md) 的准入表确定唯一归属；禁止在两个目录各存一份 |
| 代码变更 | 若改动接口、表结构、环境变量、依赖版本，须同步更新 [api-catalog.md](../architecture/api-catalog.md)、[data-dictionary.md](../architecture/data-dictionary.md)、[module-map.md](../architecture/module-map.md)，并在提交说明中列出受影响文档 |
| 技术选型变更 | 新增 ADR，明确写出「替代哪份 ADR / 决策」，并在旧 ADR 顶部补状态标注；不改写旧决策正文 |
| 过期处理 | 四象限处置：完全一致→删多余；近似互补→合并并标注来源；被取代→归档只读；时效失效→归档或删除（需用户确认） |
| 定期体检 | 每季度一次（下次：**2027-03-29**），或在大版本/生产上线后追加一次；按 P1→P4 顺序复核不一致清单 |

## 六、待授权处置清单（2026-12-29 已全部闭环）

| 原路径 | 建议动作 | 依据与风险 | 最终处置 |
|--------|---------|-----------|---------|
| `docs/backend/standards.md` | 补错误响应例外与 traceId 说明 | 与 `Api.java`、`WechatAuthController.java` 不一致 | ✅ 已修订，补 401/403/429/业务错误与 traceId 来源 |
| `docs/local-development/setup.md` | 接口段落增加指向 `api-catalog.md` 的链接 | 避免两处维护同一清单 | ✅ 已修订，补链接并声明本节为摘要 |
| `docs/architecture/overview.md` | 补一句「Redis 当前未接入」 | 与代码现状对齐 | ✅ 已修订，补注无 Redis 客户端依赖 |
| `docs/ai/architecture.md`、`project-context.md`、`workflows.md` | 三篇均为 2 行占位，是否合并为 `docs/ai/overview.md` | 合并会改变路径，需确认无外部引用 | ✅ 已确认**不合并**：保留原始文档 3.4 对应路径，`workflows.md` 已承载 PR 红线且被 INDEX 引用，后续各自扩充 |
| `docs/acceptance/phase-1.md`、`dual-ui.md`、`production-deployment.md` | 是否补日期前缀统一命名 | 改名会产生断链 | ✅ 已确认**不改名**：存量不足 50 篇，靠 INDEX 导航；日期前缀仅对新增验收记录生效 |

> 边界声明：截至 2026-12-29，工程知识库**未移动、重命名或删除任何既有文件**；仅对上述 3 篇既有文档做定点补充、对 `ADR-0001` 补替代状态标注，其余规范与 ADR 历史正文保持原样。

## 七、溯源原件同步记录（2026-12-29）

- 已原样归档 `FDE_多项目开发工程_工程建设与本地搭建实施文档_V1.1.docx` 至 `docs/source/`，SHA-256 与来源文件一致（`18bbd5ba…cdb0f`），并新增 [溯源索引](../source/README.md)。
- 溯源差异：文件名标 V1.1、封面标 V1.0；原件第 1.2 节「暂不展开生产级部署架构」「暂不建设知识库」，与当前已建成的生产编排和本知识库形成阶段演进差异，已在溯源索引逐条对照。
- 后续规则：原件只读，新增原件按「文件名 + SHA-256 + 归档日期 + 与现行工程差异」登记；原件与代码冲突时采信代码。

## 八、双端组件库基线同步（2026-12-29）

- 明确并统一现行基线：**Web = shadcn/ui**（`apps/admin/src/components/ui`、`components.json`），**微信小程序 = Taroify**（`@taroify/core@1.1.0`），以 ADR-0003 为决策源。
- 已处理 P1 第 1 项：`ADR-0001` 顶部补「部分已被 ADR-0003 替代」标注，历史原文保留；`docs/INDEX.md` 与本报告同步更新状态。
- 增量完善：`docs/frontend/standards.md` 补组件库版本、配置路径与「不混用、不新增第二套」红线；`AGENTS.md` 工程规则同步该约束；`docs/architecture/glossary.md` 补 `shadcn/ui`、`Taroify` 术语。

## 九、P1 闭环与待确认项结论（2026-12-29）

- 修订剩余 3 处不一致：`setup.md`（接口清单指向 `api-catalog.md`）、`backend/standards.md`（错误响应例外与 traceId 来源）、`architecture/overview.md`（Redis 未接入）；至此 P1 四项全部关闭。
- 确认两项不执行：`docs/ai/` 三篇保留不合并、`docs/acceptance/` 三篇不补日期前缀；命名规范仅对新增文件生效。
- 本轮未改动任何源代码、构建配置或数据库迁移；下次季度体检仍为 **2027-03-29**。
