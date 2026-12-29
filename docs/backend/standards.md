# 后端规范
Controller 负责输入校验和响应，Service 负责业务和事务，JDBC 查询包含租户条件。统一响应包含 success、code、message、data、traceId。演示身份由服务端固定解析，生产需接入可信会话。
