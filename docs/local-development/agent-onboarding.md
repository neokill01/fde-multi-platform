# 让 Agent 搭建本地环境

将本仓库交给 Codex 或其他可以执行本地命令的 Agent。用户只需配合账号登录、系统授权、许可确认和必要的重启。Agent 应主动执行可授权的检查、下载、安装、启动和验证。

## 首次使用

1. 打开 Agent，提供仓库地址 `https://github.com/neokill01/fde-multi-platform.git` 和一个保存目录。已克隆时直接打开仓库。
2. 请 Agent 检查 Git 和操作系统。Git 缺失时，Mac 可启动系统命令行工具安装，Windows 可通过 winget 安装 Git。安装后重新检查。
3. Agent 使用 Git 克隆仓库并读取 AGENTS.md。私有仓库需要用户在浏览器登录并授予访问权限。Agent 可检查 GitHub CLI，使用 `gh auth status` 检查登录，必要时运行 `gh auth login --hostname github.com --git-protocol https --web`，引导用户完成浏览器授权。缺少 CLI 时可在用户同意后按 [GitHub CLI 官方说明](https://cli.github.com/)安装，Windows 可用 winget 的 `GitHub.cli` 包。未获访问权限时停止并说明原因。
4. Agent 检查 Docker Desktop。缺失时征得用户对安装及相关许可的同意，再执行下文的安装辅助命令。系统授权、首次使用条款和 Windows 重启由用户完成。
5. Agent 重新检查 Docker，启动容器，等待健康检查，通过 Web 代理检查接口并打开页面。

## Agent 可执行的操作

在仓库根目录执行适合当前系统的命令。安装动作须先确认用户已同意安装和适用条款。无需安装本机 Node、JDK 或 PostgreSQL。

### macOS

```sh
./scripts/local/prepare-mac.sh --check
./scripts/local/prepare-mac.sh --install-git
./scripts/local/prepare-mac.sh --install-docker
./scripts/local/prepare-mac.sh --open-docker
./scripts/local/prepare-mac.sh --start
```

仅对缺失的软件执行安装。Docker 安装辅助脚本从 Docker 官方地址下载对应芯片的安装包，验证签名，并通过系统对话框请求管理员授权。若当前会话无法显示授权框，告知用户完成系统授权或使用官方安装程序。

### Windows

在 PowerShell 中执行

```powershell
.\scripts\local\prepare-windows.ps1 -Action Check
.\scripts\local\prepare-windows.ps1 -Action InstallGit
.\scripts\local\prepare-windows.ps1 -Action InstallDocker
.\scripts\local\prepare-windows.ps1 -Action OpenDocker
.\scripts\local\prepare-windows.ps1 -Action Start
```

仅对缺失的软件执行安装。安装通过 winget 获取官方包。若用户已明确接受相关软件和源的协议，可添加 `-AcceptAgreements`。否则保留安装程序的确认步骤。需要时按组织策略处理脚本执行权限，避免绕过系统安全策略。WSL 2 或虚拟化未就绪时，说明系统提示并请用户授权处理，重启后继续检查。

## 验证与继续开发

- 检查 `http://localhost:5173` 和 `http://localhost:5173/api/v1/health`，再检查 `/api/v1/organizations/current`。
- 失败时读取 `docker compose -f infra/development/compose.yml logs`，解释原因并处理可安全修复的问题。不要输出凭据。
- 停止时执行 `docker compose -f infra/development/compose.yml stop`，保留数据卷。删除数据或修改系统安全设置需先获得确认。
- 用户提出需求后，在独立功能分支开发，运行 AGENTS.md 中的检查，提交 PR 等待评审。
- Web 和共享包支持热更新。后端或依赖变更后重新执行启动命令构建。

## 可直接发送给 Codex 或其他 Agent

复制以下提示词，发送给能够操作本机的 Agent。已有仓库时在仓库目录中打开 Agent。

```text
请帮我搭建并启动 FDE 工程。

仓库地址：https://github.com/neokill01/fde-multi-platform.git

请先检查我的操作系统、Git 和 Docker Desktop。若工程尚未克隆，请协助完成 GitHub 登录授权并克隆仓库。已有工程时请检查分支和工作区状态，避免覆盖已有修改。

读取仓库根目录的 AGENTS.md 和 docs/local-development/agent-onboarding.md。优先使用 Docker 方式，按指南运行环境检查和安装辅助脚本。请主动完成已授权的下载、安装、启动和验证。需要接受软件许可、管理员授权、浏览器登录或重启时，请明确告诉我需要配合的操作。不要让我在聊天中提供密码或令牌。

启动后检查 Web 页面、健康接口和当前机构接口，打开 http://localhost:5173。若启动失败，请查看日志并处理可安全修复的问题，保留已有数据。

后续请按我的自然语言需求开发。遵守 AGENTS.md 的分支规则，运行规定的检查，创建 PR 等待人工评审。请用中文说明完成情况和需要我验证的功能。
```
