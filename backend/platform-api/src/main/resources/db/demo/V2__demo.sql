INSERT INTO organization(id,tenant_id,name) VALUES (1,1,'星河演示机构');
INSERT INTO department(id,tenant_id,organization_id,parent_id,name) VALUES (1,1,1,NULL,'总部'),(2,1,1,1,'产品部'),(3,1,1,1,'技术部');
INSERT INTO employee(id,tenant_id,department_id,name,position,status) VALUES (1,1,2,'林星','产品经理','ACTIVE'),(2,1,3,'陈明','工程师','ACTIVE'),(3,1,3,'周宁','设计师','INACTIVE');
SELECT setval(pg_get_serial_sequence('organization','id'),(SELECT max(id) FROM organization));
SELECT setval(pg_get_serial_sequence('department','id'),(SELECT max(id) FROM department));
SELECT setval(pg_get_serial_sequence('employee','id'),(SELECT max(id) FROM employee));
