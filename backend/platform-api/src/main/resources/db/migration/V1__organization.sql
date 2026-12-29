CREATE TABLE organization (id BIGSERIAL PRIMARY KEY, tenant_id BIGINT NOT NULL, name TEXT NOT NULL, UNIQUE(tenant_id,id));
CREATE TABLE department (id BIGSERIAL PRIMARY KEY, tenant_id BIGINT NOT NULL, organization_id BIGINT NOT NULL, parent_id BIGINT, name TEXT NOT NULL, UNIQUE(tenant_id,id), FOREIGN KEY(tenant_id,organization_id) REFERENCES organization(tenant_id,id), FOREIGN KEY(tenant_id,parent_id) REFERENCES department(tenant_id,id));
CREATE TABLE employee (id BIGSERIAL PRIMARY KEY, tenant_id BIGINT NOT NULL, department_id BIGINT NOT NULL, name TEXT NOT NULL, position TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('ACTIVE','INACTIVE')), FOREIGN KEY(tenant_id,department_id) REFERENCES department(tenant_id,id));
CREATE INDEX employee_tenant_department ON employee(tenant_id,department_id);
CREATE INDEX department_tenant_parent ON department(tenant_id,parent_id);
