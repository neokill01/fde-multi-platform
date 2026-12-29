# 第一阶段验收记录

## 已验证
- pnpm lint、pnpm typecheck、pnpm test 均通过。
- pnpm build 通过，包含 Web 和微信小程序构建。
- backend/platform-api 下 ./mvnw package 通过，执行 3 项后端测试。
- Docker Compose 启动 PostgreSQL 16.10，健康检查通过。
- Java 本地服务连接数据库，Flyway 从空库执行 V1、V2。
- 验证健康检查、组织树、人员分页和详情接口。通过 POST 创建虚构联调记录并读取，随后清理该记录。
- Web 开发服务器启动成功，代理健康检查返回成功。

## 待人工验证
微信开发者工具中的页面展示、真机网络与正式小程序 AppID 需要在对应工具中确认。当前使用游客 AppID 和本地演示身份。生产认证、授权及跨租户隔离验收属于后续上线工作。

## 构建说明
Turborepo 对仅执行类型检查的共享包提示无构建产物。共享包由应用构建时直接编译 TypeScript 源码。Maven 测试输出 Mockito 动态代理警告。
