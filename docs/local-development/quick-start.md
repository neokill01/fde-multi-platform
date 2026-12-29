# 快速启动本地开发环境

适用于 macOS 和 Windows。提供容器和本机两种启动方式。

如需 AI 协助安装和启动，参见 [Agent 搭建指南](agent-onboarding.md)。

## 推荐方式：轻量容器启动

只需安装并启动 [Docker Desktop](https://www.docker.com/products/docker-desktop/)，然后双击根目录的 **启动容器环境.command**（Mac）或 **启动容器环境.cmd**（Windows）。首次会下载镜像并构建 Web 和后端，需联网。完成后自动打开管理后台。

- 使用 GitHub Desktop 克隆工程即可。本机无需安装 Node、JDK 或 PostgreSQL。
- 停止时双击 **停止容器环境.command** 或 **停止容器环境.cmd**。演示数据保存在独立容器卷中，停止后仍保留。
- Web 和共享包源码修改支持热更新。修改后端源码、依赖或构建配置后，重新双击启动入口以重新构建。
- 使用 Codex 或其他 Agent 打开同一工程开发。小程序仍可按下文方式使用本机工具构建。
- Windows 首次安装 Docker Desktop 可能需要管理员权限、启用 WSL 2 并重启。企业使用前请确认 Docker Desktop 许可。
- 启动失败时检查 Docker Desktop 是否运行、5173 和 8080 端口是否被占用。可用 `docker compose -f infra/development/compose.yml logs` 获取日志。

## 免容器方式：第一次使用

1. 使用 [GitHub Desktop](https://desktop.github.com/) 登录有权限的 GitHub 账号，克隆本仓库。已有工程可先切换到需要开发的分支并获取更新。
2. 安装 [Node.js 24.23.0](https://nodejs.org/en/download/)、[JDK 21](https://adoptium.net/temurin/releases/?version=21) 和 [PostgreSQL 16](https://www.postgresql.org/download/)。安装 PostgreSQL 时记住本地账号和密码，并启动数据库服务。Java 和 Node 安装后重新打开终端或重新登录系统以刷新环境变量。
3. Mac 双击根目录的 **启动开发环境.command**。Windows 双击 **启动开发环境.cmd**。若系统拦截未签名文件，请先核对来源并按组织的安全策略授权运行。
4. 首次启动按提示输入 PostgreSQL 账号、端口和密码。账号需有创建数据库和创建表的权限。密码输入时不显示。
5. 启动器自动准备 pnpm、安装依赖、创建 `platform_fde_dev` 数据库，随后启动后端和 Web。首次下载依赖及 Maven 组件需要网络。
6. 浏览器自动打开管理后台。保持启动窗口打开，按 Ctrl+C 停止服务。

## 免容器方式：日常使用

双击启动文件即可。浏览器未自动打开时，访问 [管理后台](http://localhost:5173)。后端健康检查位于 [健康检查](http://localhost:8080/api/v1/health)。

在管理后台查看组织架构、搜索人员并新增演示人员。开发时可直接使用 Codex 或其他支持本地仓库的 Agent 打开工程，按根目录 AGENTS.md 在功能分支修改代码。Web 支持热更新。后端修改后如未自动生效，停止并重新启动。

## 常见问题

- **找不到 Node 或 Java**：确认安装版本并重新登录系统。JDK 需提供可用的 java 命令，部分系统还需设置 JAVA_HOME。
- **连接数据库失败**：确认 PostgreSQL 服务已启动，检查账号、密码和端口。脚本会查找常见安装路径及系统 PATH 中的 psql。
- **修改已保存的数据库配置**：关闭启动器，删除本地 `.fde-dev/config.json`，重新启动并输入配置。此操作不删除数据库。该文件包含本地密码，已加入 Git 忽略规则，请限制其他用户访问。
- **端口被占用**：关闭占用 5173 或 8080 的应用后重试。启动器不会终止其他程序。
- **依赖下载失败**：检查网络和代理，再次双击重试。
- **Mac 无法双击运行**：确认文件有执行权限，并在系统安全设置中按组织策略处理。

## 可选的小程序开发

安装微信开发者工具后，在 Agent 中运行仓库的 `pnpm dev:miniapp`，然后在微信开发者工具中导入 `apps/miniapp/dist`。保持后端运行。真机访问还需配置可访问的 API 地址及合法域名。

## 数据与安全

脚本仅连接本机 PostgreSQL，复用专用演示数据库，不清空已有数据。Flyway 在后端启动时执行迁移。请勿将生产账号或真实人员数据用于本地演示。配置和工具缓存在 `.fde-dev/`，不提交到 Git。
