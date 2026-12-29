# ADR 0001 工程技术栈

> 状态：**部分已被 ADR-0003 替代**（2026-12-29 标注）。下文「Web 使用原生 HTML 和 CSS，避免引入组件库依赖」为历史初始选型，已失效；现行方案为 Web 使用 **shadcn/ui**，微信小程序使用 **Taroify**（`@taroify/core@1.1.0`），详见 [ADR 0003](ADR-0003-web-miniapp-ui.md) 与 [前端规范](../frontend/standards.md)。其余技术栈选型继续有效。

采用 pnpm Workspace 和 Turborepo 管理前端，Taro 支持微信小程序，Vite 支持 Web。Web 使用原生 HTML 和 CSS，避免引入组件库依赖。API 使用共享 fetch/端侧传输适配，后端采用 Java 21、Spring Boot、JDBC、Flyway 和 PostgreSQL。版本固定以便复现。
