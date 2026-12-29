# 总体架构
Taro 小程序与 React Web 使用共享 TypeScript 契约和 API Client，通过 HTTP 访问 Spring Boot 模块化单体。服务通过 JDBC 访问 PostgreSQL，Flyway 管理结构与演示数据。Redis 为可选服务。
