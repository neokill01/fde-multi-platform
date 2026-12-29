package com.example.platform.modules.tenant;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;

public final class TenantContext {
  private TenantContext() {}

  public static long currentTenantId() {
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    if (authentication instanceof JwtAuthenticationToken jwt) {
      return positiveClaim(jwt.getToken().getClaim("tenant_id"));
    }
    // Only local requests can reach business endpoints without a validated JWT.
    return 1L;
  }

  public static long positiveClaim(Object value) {
    try {
      long id = Long.parseLong(String.valueOf(value));
      if (id > 0) return id;
    } catch (NumberFormatException ignored) { }
    throw new IllegalArgumentException("Invalid identity claim");
  }
}
