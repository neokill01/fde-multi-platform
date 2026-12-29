package com.example.platform.config;

import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.oauth2.jwt.Jwt;
import static org.junit.jupiter.api.Assertions.*;

class ProductionClaimsTest {
  private Jwt token(long tenant,String audience) {
    return Jwt.withTokenValue("test").header("alg","RS256").subject("test")
        .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(300))
        .audience(List.of(audience)).claim("tenant_id",tenant)
        .claim("user_id",7).claim("name","Test").build();
  }
  @Test void requiresValidTenantAndAudience() {
    var validator=ProductionSecurityConfig.claims("platform-api");
    assertFalse(validator.validate(token(1,"platform-api")).hasErrors());
    assertTrue(validator.validate(token(0,"platform-api")).hasErrors());
    assertTrue(validator.validate(token(1,"other")).hasErrors());
  }
}
