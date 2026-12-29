# ADR 0001 工程技术栈
采用 pnpm Workspace 和 Turborepo 管理前端，Taro 支持微信小程序，Vite 支持 Web。Web 使用原生 HTML 和 CSS，避免引入组件库依赖。API 使用共享 fetch/端侧传输适配，后端采用 Java 21、Spring Boot、JDBC、Flyway 和 PostgreSQL。版本固定以便复现。
