# 本地搭建
端口默认为 PostgreSQL 5432、API 8080、Web 5173。修改 POSTGRES_PORT 时同步设置 DATABASE_URL。服务从环境变量读取 POSTGRES_PASSWORD，复制 .env 后可执行 set -a; source .env; set +a 导出。数据库通过 docker compose up -d postgres 启动。可选 Redis 使用 docker compose --profile optional up -d redis。
启动顺序为安装前端依赖、启动数据库、启动 Java、启动 Web 或小程序。健康检查为 GET /api/v1/health。小程序开发工具需允许本地调试请求，真机需要可访问的地址及合法域名配置。端口冲突时检查占用进程。数据库连接失败时检查容器健康状态和环境变量。

## 版本与接口
Node 24.23.0、pnpm 10.11.0、JDK 21、Maven 3.9.9、Spring Boot 3.5.7、Taro 4.1.9、PostgreSQL 16.10。通过 ./mvnw 使用固定 Maven 版本。API 支持健康检查、当前用户、当前机构、部门树与详情、人员分页与详情。POST /api/v1/employees 可创建演示人员，字段为 name、departmentId、position、status，状态支持 ACTIVE 和 INACTIVE。完整端点（含 `POST /api/v1/auth/wechat` 微信登录）、参数与权限矩阵以 [接口清单](../architecture/api-catalog.md) 为准，本节仅作摘要。

微信项目默认使用游客 AppID。需要正式预览时在开发者工具中配置有权限的 AppID。应用环境文件可从各自的 .env.example 复制。
