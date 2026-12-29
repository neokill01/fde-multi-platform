package com.example.platform.modules.organization;
import com.example.platform.common.Api;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/v1")
public class DirectoryController {
  private final DirectoryService service;
  public DirectoryController(DirectoryService service) { this.service=service; }
  @GetMapping("/health") public Object health() { service.checkHealth(); return Api.ok(Map.of("status","UP")); }
  @GetMapping("/organizations/current") public Object organization() { return Api.ok(service.organization()); }
  @GetMapping("/departments/tree") public Object tree() { return Api.ok(service.tree()); }
  @GetMapping("/departments/{id}") public Object department(@PathVariable long id) { return Api.ok(service.department(id)); }
  @GetMapping("/employees") public Object employees(@RequestParam(defaultValue="1") int page,@RequestParam(defaultValue="20") int pageSize,@RequestParam(defaultValue="") String search,@RequestParam(defaultValue="") String status) { return Api.ok(service.employees(page,pageSize,search,status)); }
  @GetMapping("/employees/{id}") public Object employee(@PathVariable long id) { return Api.ok(service.employee(id)); }
  public record CreateEmployee(@NotBlank String name,@Positive long departmentId,@NotBlank String position,@NotBlank String status) {}
  @PostMapping("/employees") public Object create(@Valid @RequestBody CreateEmployee input) { return Api.ok(service.create(input.name(),input.departmentId(),input.position(),input.status())); }
}
