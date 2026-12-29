package com.example.platform.modules.identity;

import com.example.platform.common.Api;
import com.example.platform.modules.tenant.TenantContext;
import com.example.platform.modules.organization.DirectoryService;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class DemoIdentityController {
  private final DirectoryService directory;
  public DemoIdentityController(DirectoryService directory) { this.directory=directory; }
  @GetMapping("/me") public Object me(@AuthenticationPrincipal Jwt jwt) {
    if (jwt == null) return Api.ok(Map.of("id",1,"name","演示用户","organizationId",1));
    return Api.ok(Map.of("id",TenantContext.positiveClaim(jwt.getClaim("user_id")),
        "name",jwt.getClaimAsString("name"),"organizationId",directory.organization().get("id")));
  }
}
