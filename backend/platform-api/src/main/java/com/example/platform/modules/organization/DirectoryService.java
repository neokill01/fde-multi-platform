package com.example.platform.modules.organization;
import com.example.platform.common.Api;
import com.example.platform.modules.tenant.TenantContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.*;
@Service
public class DirectoryService {
  // Demo identity is resolved server-side. Replace with authenticated session before deployment.

  private final JdbcTemplate db;
  public DirectoryService(JdbcTemplate db) { this.db=db; }
  public void checkHealth() { db.queryForObject("SELECT 1",Integer.class); }
  public record Employee(long id,String name,long departmentId,String departmentName,String position,String status) {}
  public record Department(long id,String name,Long parentId,List<Department> children) {}
  public record Detail(long id,String name,Long parentId,List<Employee> members) {}
  public record Page(int page,int pageSize,long total,List<Employee> records) {}
  private final org.springframework.jdbc.core.RowMapper<Employee> mapper=(r,n)->new Employee(r.getLong("id"),r.getString("name"),r.getLong("department_id"),r.getString("department_name"),r.getString("position"),r.getString("status"));
  private static final String SELECT="SELECT e.id,e.name,e.department_id,d.name AS department_name,e.position,e.status FROM employee e JOIN department d ON d.id=e.department_id AND d.tenant_id=e.tenant_id WHERE e.tenant_id=? ";
  public Map<String,Object> organization() {
    return db.queryForMap("SELECT id,name FROM organization WHERE tenant_id=? ORDER BY id LIMIT 1",TenantContext.currentTenantId());
  }
  public List<Department> tree() {
    List<Department> all=db.query("SELECT id,name,parent_id FROM department WHERE tenant_id=? ORDER BY id",(r,n)->new Department(r.getLong("id"),r.getString("name"),(Long)r.getObject("parent_id"),new ArrayList<>()),TenantContext.currentTenantId());
    List<Department> roots=new ArrayList<>(); Map<Long,Department> index=new HashMap<>();
    all.forEach(d->index.put(d.id(),d));
    for (Department d:all) { if(d.parentId()==null) roots.add(d); else if(index.containsKey(d.parentId())) index.get(d.parentId()).children().add(d); }
    return roots;
  }
  public Detail department(long id) {
    List<Detail> rows=db.query("SELECT id,name,parent_id FROM department WHERE tenant_id=? AND id=?",(r,n)->new Detail(r.getLong("id"),r.getString("name"),(Long)r.getObject("parent_id"),db.query(SELECT+" AND e.department_id=? ORDER BY e.id",mapper,TenantContext.currentTenantId(),id)),TenantContext.currentTenantId(),id);
    return rows.stream().findFirst().orElseThrow(Api.Missing::new);
  }
  public Page employees(int page,int size,String search,String status) {
    if(page<1 || size<1 || size>100) throw new IllegalArgumentException();
    String where=" AND e.name ILIKE ? AND (? = '' OR e.status = ?) ";
    String term="%"+search+"%";
    long total=db.queryForObject("SELECT count(*) FROM employee e WHERE e.tenant_id=?"+where,Long.class,TenantContext.currentTenantId(),term,status,status);
    List<Employee> records=db.query(SELECT+where+" ORDER BY e.id LIMIT ? OFFSET ?",mapper,TenantContext.currentTenantId(),term,status,status,size,(long)(page-1)*size);
    return new Page(page,size,total,records);
  }
  public Employee employee(long id) { return db.query(SELECT+" AND e.id=?",mapper,TenantContext.currentTenantId(),id).stream().findFirst().orElseThrow(Api.Missing::new); }
  @org.springframework.transaction.annotation.Transactional
  public Employee create(String name,long departmentId,String position,String status) {
    department(departmentId);
    if(!Set.of("ACTIVE","INACTIVE").contains(status)) throw new IllegalArgumentException();
    Long id=db.queryForObject("INSERT INTO employee(tenant_id,department_id,name,position,status) VALUES (?,?,?,?,?) RETURNING id",Long.class,TenantContext.currentTenantId(),departmentId,name,position,status);
    return employee(id);
  }
}
