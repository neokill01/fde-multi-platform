# FDE 多项目开发工程
FDE Engineering Workspace 是面向多项目的研发工作区。首个示例覆盖组织与人员管理。

## 快速启动

推荐使用 [Mac / Windows 双击启动指南](docs/local-development/quick-start.md)。支持 Docker Desktop 和免容器两种方式。也可让 Agent 按 [搭建指南](docs/local-development/agent-onboarding.md) 协助安装和启动。

### 手动启动（可选）
准备 Node 24.23.0、pnpm 10.11.0、JDK 21、Docker 和微信开发者工具。

1. 使用 corepack prepare pnpm@10.11.0 --activate 后执行 pnpm install。
2. 复制 .env.example 为 .env，设置本地密码。执行 docker compose up -d postgres，使用 docker compose ps 检查健康状态。
3. 将 .env 中的 POSTGRES_PASSWORD 导出到终端。在 backend/platform-api 执行 ./mvnw spring-boot:run -Dspring-boot.run.profiles=local。
4. 在根目录执行 pnpm dev:admin，访问 http://localhost:5173。API 文档位于 http://localhost:8080/swagger-ui/index.html。
5. 执行 pnpm dev:miniapp，用微信开发者工具打开 apps/miniapp/dist。真机需将 TARO_APP_API_BASE 设置为设备可访问的地址，并配置合法域名。

## 工程检查
执行 pnpm lint、pnpm typecheck、pnpm test、pnpm build。后端在 backend/platform-api 执行 ./mvnw test。详细说明见 docs/local-development/setup.md。

## 目录
apps 存放应用，packages 存放跨端共享代码，backend 存放 Java 服务，database 存放数据库辅助资料，infra 存放基础设施说明，docs 存放工程文档。

## 安全边界
当前身份为本地固定演示身份。正式部署前必须接入认证授权，完成跨租户隔离测试，并配置 HTTPS、密钥管理与允许的访问域名。

## 生产部署

生产编排、身份配置、小程序发布及备份恢复步骤见 [生产部署与运维](docs/local-development/production-deployment.md)。本地演示启动方式保持不变。
