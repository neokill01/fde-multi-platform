-- Run with psql as platform_app. Supply tenant_id and organization_name with -v.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO organization(tenant_id,name) VALUES (:'tenant_id'::bigint, :'organization_name')
RETURNING id AS organization_id \gset
INSERT INTO department(tenant_id,organization_id,name)
VALUES (:'tenant_id'::bigint, :'organization_id'::bigint, '总部');
COMMIT;
