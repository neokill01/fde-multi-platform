# 生产部署与运维

## 部署范围

生产编排位于 `infra/production/compose.yml`。Caddy 提供 HTTPS，Nginx 提供 Web 静态资源，Spring Boot 提供 API，PostgreSQL 使用持久卷。数据库与 API 不直接映射宿主机端口。小程序在开发者工具中单独构建和发布。

本方案适用于单机 Docker Compose。高可用、跨机容灾、集中监控和托管数据库需按实际环境扩展。生产环境需准备域名、正确的 DNS、开放 80/443 入口，以及 API 到身份服务和微信接口的出站 HTTPS。

## 身份服务

Web 使用 OIDC 授权码加 PKCE 登录。配置公共客户端，允许回调地址 `https://域名/auth/callback`，允许 Web 域访问。访问令牌须由配置的 issuer 签发，包含目标 audience、正整数 `tenant_id` 和 `user_id`、非空 `name`、有效期及 `platform.read` 权限。写入接口还需 `platform.write`。在身份服务中按用户授权这些 scope，并配置访问令牌的 audience 和自定义声明。

微信登录由后端使用 AppID 和 AppSecret 向微信交换临时代码。系统只允许已在 `wechat_identity` 开通的账号登录，签发有效期 15 分钟、仅含读取权限的 JWT。微信 AppSecret 和签名私钥仅保存在服务端。关闭账号后，已签发令牌最长仍可使用 15 分钟。

## 配置

在服务器检出代码，将 `infra/production/.env.example` 复制为同目录的 `.env`，替换域名、OIDC 配置、JWT audience 和微信 AppID。两个 issuer 必须是不同的 HTTPS 地址。微信 issuer 是本系统签发令牌的固定标识，无需对外提供发现接口。

在 `infra/production/secrets/` 下创建以下文件，内容来自密钥管理系统或安全生成流程。

- `POSTGRES_PASSWORD` 是数据库管理员密码。
- `DB_APP_PASSWORD` 是应用数据库账号密码。
- `WECHAT_APP_SECRET` 是微信平台提供的密钥。
- `JWT_PRIVATE_KEY` 是 PKCS#8 RSA 私钥 PEM。
- `JWT_PUBLIC_KEY` 是对应的公钥 PEM。

可在受控服务器使用 `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out JWT_PRIVATE_KEY` 和 `openssl pkey -in JWT_PRIVATE_KEY -pubout -out JWT_PUBLIC_KEY` 生成签名密钥。妥善保管和轮换私钥。普通 Compose 的文件型 secrets 由宿主机文件挂载。确保容器内应用用户 UID 10001 和 PostgreSQL 初始化用户能读取各自所需文件。可用仅 root 可访问的宿主机目录（权限 0700）配合只读文件（0444），或使用适合部署平台的密钥挂载权限。不要提交密钥或将其写入镜像。

## 启动

从仓库根目录执行

```bash
docker compose --env-file infra/production/.env -f infra/production/compose.yml config --quiet
docker compose --env-file infra/production/.env -f infra/production/compose.yml up -d --build
docker compose --env-file infra/production/.env -f infra/production/compose.yml ps
```

首次启动创建数据库角色。应用账号拥有业务对象和迁移所需权限。初始化脚本仅在空数据卷运行，修改密码时须同步更新数据库角色密码和密钥文件。生产 Flyway 只加载 `db/migration`，不会写入本地演示数据。

生产 Web 的 OIDC 公共配置在镜像构建时写入。变更时重新构建 Web。Caddy 自动申请证书需要域名解析和可达的验证端口。配置入口限流、监控和告警。应用内微信登录限流为单实例每分钟 120 次，正式流量应再使用网关或 WAF 的分来源限流。

## 开通组织与账号

在受控运维终端进入数据库，使用 `platform_app` 的安全凭据执行操作。首次创建组织可运行

```bash
docker compose --env-file infra/production/.env -f infra/production/compose.yml exec -T postgres \
  psql -U platform_app -d platform -v tenant_id=101 -v organization_name='正式组织名称' \
  < infra/production/provision-organization.sql
```

每个租户创建一次组织。OIDC 身份服务应为用户配置对应的租户和用户声明。微信账号需先通过授权流程取得该 AppID 下的 OpenID。运维人员可在可信终端设置 `WECHAT_APP_ID` 与指向密钥文件的 `WECHAT_SECRET_FILE`，运行 `python3 scripts/wechat-identify.py`，输入从该小程序获取的全新 `wx.login` 临时代码。代码只能使用一次，应在有效期内完成。通过受控渠道将 OpenID、AppID、租户 ID、用户 ID 和显示名称写入 `wechat_identity`。仅绑定已核验的用户，禁止公开收集代码或 OpenID。

## 微信生产构建

从根目录执行，替换为实际 HTTPS 域名和 AppID

```bash
TARO_APP_API_BASE=https://admin.example.com WECHAT_APP_ID=wx0000000000000000 \
  pnpm --filter miniapp build:production
```

用微信开发者工具打开 `apps/miniapp/dist`，配置合法请求域名，验证登录、权限和真机网络后由有权限的人员提交审核。构建产物包含 AppID 和公开 API 地址，不包含 AppSecret。微信登录需要事先完成账号绑定。

## 备份与恢复

```bash
infra/production/backup.sh
infra/production/restore.sh infra/production/backups/指定备份.dump restore_check
```

备份脚本生成权限受限的 PostgreSQL 自定义格式归档并检查目录。恢复脚本只创建新的 `restore_` 前缀数据库，已有同名库时失败。恢复失败时保留新建库供排查。验证表数量、业务数据和 Flyway 历史后，在维护窗口暂停写入，完成最终备份与切换。默认编排连接 `platform`，切换需调整 API 的 `DATABASE_URL` 并确认新库权限。恢复本地演示库会带入演示数据和迁移历史，须先制定数据清理与 Flyway 兼容方案。

可将 `fde-backup.service.example` 和 `fde-backup.timer.example` 复制到服务器的 systemd 配置目录，修改路径后启用定时器。备份需加密复制到独立存储，设置保留期，定期演练恢复。逻辑备份不提供任意时间点恢复，较高恢复目标需配置 WAL 归档或托管数据库备份。

## 更新与回退

发布前记录镜像版本并备份数据库。先在预生产验证迁移，再构建并更新服务。数据库结构变更可能无法直接回退应用版本，需事先评估兼容性和恢复方案。不要执行 `docker compose down -v`，该操作会删除数据卷。

检查 API 健康、OIDC 登录、微信登录、跨租户访问拒绝和备份告警。上线前还应设置集中日志、资源监控、安全更新及密钥轮换流程。健康接口检查 API 和数据库连接，外部身份服务需额外监测。

绑定微信账号时，可进入受控的 `psql` 会话，使用变量引用避免拼接 SQL。以下提示由操作员输入已核验的值。

```sql
\prompt 'AppID: ' app_id
\prompt 'OpenID: ' open_id
\prompt 'Tenant ID: ' tenant_id
\prompt 'User ID: ' user_id
\prompt 'Display name: ' display_name
INSERT INTO wechat_identity(app_id,open_id,tenant_id,user_id,display_name)
VALUES (:'app_id',:'open_id',:'tenant_id'::bigint,:'user_id'::bigint,:'display_name');
```
