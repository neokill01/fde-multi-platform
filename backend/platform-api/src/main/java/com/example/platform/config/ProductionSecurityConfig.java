package com.example.platform.config;

import com.example.platform.modules.tenant.TenantContext;
import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import java.nio.file.*;
import java.security.interfaces.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.converter.RsaKeyConverters;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@Profile("production")
public class ProductionSecurityConfig {
  @Bean RSAPublicKey wechatPublicKey(@Value("${platform.auth.public-key-file}") String path) throws Exception {
    try (var stream=Files.newInputStream(Path.of(path))) { return RsaKeyConverters.x509().convert(stream); }
  }
  @Bean RSAPrivateKey wechatPrivateKey(@Value("${platform.auth.private-key-file}") String path) throws Exception {
    try (var stream=Files.newInputStream(Path.of(path))) { return RsaKeyConverters.pkcs8().convert(stream); }
  }
  @Bean JwtEncoder wechatEncoder(RSAPublicKey publicKey, RSAPrivateKey privateKey) {
    var key=new com.nimbusds.jose.jwk.RSAKey.Builder(publicKey).privateKey(privateKey).keyID("wechat").build();
    return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key)));
  }
  static OAuth2TokenValidator<Jwt> claims(String audience) {
    return token -> {
      try {
        TenantContext.positiveClaim(token.getClaim("tenant_id"));
        TenantContext.positiveClaim(token.getClaim("user_id"));
        String name=token.getClaimAsString("name");
        if (token.getExpiresAt()!=null && token.getAudience().contains(audience) && name!=null && !name.isBlank()) return OAuth2TokenValidatorResult.success();
      } catch (RuntimeException ignored) { }
      return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token","Invalid identity claims",null));
    };
  }
  @Bean SecurityFilterChain productionSecurity(HttpSecurity http,
      @Value("${platform.auth.issuer}") String issuer,
      @Value("${platform.auth.wechat-issuer}") String wechatIssuer,
      @Value("${platform.auth.audience}") String audience, RSAPublicKey publicKey) throws Exception {
    if (!issuer.startsWith("https://") || !wechatIssuer.startsWith("https://") || issuer.equals(wechatIssuer) || audience.isBlank())
      throw new IllegalArgumentException("Production issuers must be distinct HTTPS URLs and audience must be set");
    var external=NimbusJwtDecoder.withIssuerLocation(issuer).build();
    external.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(issuer),claims(audience)));
    var wechat=NimbusJwtDecoder.withPublicKey(publicKey).build();
    wechat.setJwtValidator(new DelegatingOAuth2TokenValidator<>(JwtValidators.createDefaultWithIssuer(wechatIssuer),claims(audience)));
    Map<String,AuthenticationManager> managers=new HashMap<>();
    managers.put(issuer,new ProviderManagerFactory(external).manager());
    managers.put(wechatIssuer,new ProviderManagerFactory(wechat).manager());
    var resolver=new JwtIssuerAuthenticationManagerResolver((org.springframework.security.authentication.AuthenticationManagerResolver<String>) managers::get);
    return http.csrf(csrf -> csrf.disable())
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(auth -> auth
            .requestMatchers(org.springframework.http.HttpMethod.GET,"/api/v1/health").permitAll()
            .requestMatchers(org.springframework.http.HttpMethod.POST,"/api/v1/auth/wechat").permitAll()
            .requestMatchers(org.springframework.http.HttpMethod.GET,"/api/v1/**").hasAuthority("SCOPE_platform.read")
            .requestMatchers(org.springframework.http.HttpMethod.POST,"/api/v1/**").hasAuthority("SCOPE_platform.write")
            .anyRequest().denyAll())
        .oauth2ResourceServer(oauth -> oauth.authenticationManagerResolver(resolver)).build();
  }
  private record ProviderManagerFactory(JwtDecoder decoder) {
    AuthenticationManager manager() {
      return new org.springframework.security.authentication.ProviderManager(new JwtAuthenticationProvider(decoder));
    }
  }
}
