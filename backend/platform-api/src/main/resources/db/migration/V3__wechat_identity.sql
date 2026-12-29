CREATE TABLE wechat_identity (
  app_id TEXT NOT NULL,
  open_id TEXT NOT NULL,
  tenant_id BIGINT NOT NULL CHECK (tenant_id > 0),
  user_id BIGINT NOT NULL CHECK (user_id > 0),
  display_name TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (app_id, open_id)
);
