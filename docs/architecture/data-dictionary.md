# 数据模型与字段字典

> 依据：Flyway 迁移脚本扫描，核对日期 2026-12-29。所有业务表通过 `tenant_id` 做租户隔离，跨表外键同时约束租户（`docs/database/standards.md:1`）。

## 实体关系

```
organization (tenant_id, id)
     │  UNIQUE(tenant_id,id)
     ├──< department (tenant_id, organization_id, parent_id, id)
     │        │  UNIQUE(tenant_id,id)
     │        │  自引用外键 (tenant_id,parent_id) → department(tenant_id,id)
     │        └──< employee (tenant_id, department_id, id)
     │                 外键 (tenant_id,department_id) → department(tenant_id,id)

wechat_identity (app_id, open_id)  ── 独立表，以 tenant_id + user_id 关联业务身份
```

## 表与字段

### `organization`（`V1__organization.sql:1`）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | BIGSERIAL | PRIMARY KEY | 组织 ID，与 `tenant_id` 组成唯一键 |
| `tenant_id` | BIGINT | NOT NULL | 租户 ID |
| `name` | TEXT | NOT NULL | 组织名称 |
| — | — | `UNIQUE(tenant_id, id)` | 供子表复合外键引用 |

### `department`（`V1__organization.sql:2`）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | BIGSERIAL | PRIMARY KEY | 部门 ID |
| `tenant_id` | BIGINT | NOT NULL | 租户 ID |
| `organization_id` | BIGINT | NOT NULL | 外键 `(tenant_id, organization_id)` → `organization` |
| `parent_id` | BIGINT | 可空 | 外键 `(tenant_id, parent_id)` → `department`；空表示根部门 |
| `name` | TEXT | NOT NULL | 部门名称 |
| — | — | `UNIQUE(tenant_id, id)`、`INDEX department_tenant_parent(tenant_id,parent_id)` | 树查询与复合外键支持 |

### `employee`（`V1__organization.sql:3-4`）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `id` | BIGSERIAL | PRIMARY KEY | 人员 ID |
| `tenant_id` | BIGINT | NOT NULL | 租户 ID |
| `department_id` | BIGINT | NOT NULL | 外键 `(tenant_id, department_id)` → `department` |
| `name` | TEXT | NOT NULL | 姓名；列表支持 `ILIKE` 模糊搜索 |
| `position` | TEXT | NOT NULL | 岗位 |
| `status` | TEXT | NOT NULL, `CHECK (status IN ('ACTIVE','INACTIVE'))` | 在职 / 停用 |
| — | — | `INDEX employee_tenant_department(tenant_id,department_id)` | 部门成员与分页查询 |

### `wechat_identity`（`V3__wechat_identity.sql:1-9`）

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `app_id` | TEXT | NOT NULL, 联合主键 | 微信小程序 AppID |
| `open_id` | TEXT | NOT NULL, 联合主键 | 微信用户在该小程序下的 OpenID |
| `tenant_id` | BIGINT | NOT NULL, `CHECK (> 0)` | 绑定租户 |
| `user_id` | BIGINT | NOT NULL, `CHECK (> 0)` | 绑定用户 |
| `display_name` | TEXT | NOT NULL | 令牌中的 `name` 声明来源 |
| `enabled` | BOOLEAN | NOT NULL DEFAULT TRUE | 关闭账号后，已签发令牌最长仍有效 15 分钟 |

## Flyway 迁移与加载范围

| 版本 | 文件 | 内容 | 加载 profile |
|------|------|------|-------------|
| V1 | `db/migration/V1__organization.sql` | 三张组织域业务表与索引 | 全部 |
| V2 | `db/demo/V2__demo.sql` | 1 个演示组织、3 个部门、3 名虚构人员，并重置序列 | 仅非生产 |
| V3 | `db/migration/V3__wechat_identity.sql` | 微信身份绑定表 | 全部 |

- `application.yml:10`：`locations: classpath:db/migration,classpath:db/demo`（包含演示数据）。
- `application-production.yml:4-5`：`locations: classpath:db/migration`（仅结构与正式表，不写演示数据）。
- 演示数据（`V2__demo.sql:1-3`）：租户 1「星河演示机构」；总部（1）下产品部（2）、技术部（3）；林星（产品经理 / ACTIVE）、陈明（工程师 / ACTIVE）、周宁（设计师 / INACTIVE）。

## 生产初始化相关 SQL

- `infra/production/postgres-init/01-app-role.sh:1-10`：仅在空数据卷执行，创建 `platform_app` 登录角色并授予 `platform` 库连接与 `public` schema 权限；密码来自 `/run/secrets/DB_APP_PASSWORD`。
- `infra/production/provision-organization.sql:1-8`：以 `platform_app` 执行，按 `-v tenant_id` 与 `-v organization_name` 创建组织及「总部」根部门，每租户仅执行一次（见 `docs/local-development/production-deployment.md:43-51`）。

## 租户隔离约束（工程红线）

1. 服务端可信身份解析租户：`TenantContext.currentTenantId()` 从 JWT `tenant_id` 读取，无 JWT 时仅本地回退 `1L`（`TenantContext.java:9-16`）；禁止从客户端请求参数取租户 ID。
2. 数据查询必须包含租户条件：所有 `DirectoryService` SQL 带 `e.tenant_id=?` 或 `WHERE tenant_id=?`（`DirectoryService.java:19-48`）。
3. 跨表外键同时约束租户，防止跨租户悬挂引用（`V1__organization.sql:2-3`、`docs/database/standards.md:1`）。
4. `wechat_identity` 通过 `(app_id, open_id)` 反查唯一租户/用户授权，不信任客户端声明（`WechatAuthController.java:59-61`）。
