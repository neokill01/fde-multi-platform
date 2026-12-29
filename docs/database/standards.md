# 数据库规范
所有结构变更通过 backend/platform-api/src/main/resources/db/migration 下的版本脚本提交。业务表包含 tenant_id，跨表外键同时约束租户。演示数据为虚构数据。
