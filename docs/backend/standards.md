# 后端规范
Controller 负责输入校验和响应，Service 负责业务和事务，JDBC 查询包含租户条件。统一响应 `Api.Response` 包含 success、code、message、data、traceId（`Api.java:8`）；traceId 由 `RequestTraceFilter.java:13-16` 生成 UUID 并写入 MDC 与 `X-Trace-Id` 响应头，`Api.traceId()` 优先读取 MDC（`Api.java:9`）。演示身份由服务端固定解析，生产需接入可信会话。

## 错误响应例外
- **401 / 403**：由 Spring Security 过滤器链直接拒绝，返回空响应体，不经过 `Api.Response` 包装（`ProductionSecurityConfig.java:60-66`）。
- **429**：微信登录限流时仍返回 `Api.Response`，`success=false`、`code=RATE_LIMITED`（`WechatAuthController.java:45-46`）。
- **其余业务错误**：由 `Api.Errors` 统一包装，如 400 `INVALID_ARGUMENT`、404 `NOT_FOUND`、500 `INTERNAL_ERROR`（`Api.java:12-19`）；完整端点与权限矩阵见 [接口清单](../architecture/api-catalog.md)。
