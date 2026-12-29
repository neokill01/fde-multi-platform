package com.example.platform.modules.identity;

import com.example.platform.common.Api;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

@RestController
@Profile("production")
@RequestMapping("/api/v1/auth")
public class WechatAuthController {
  private final JdbcTemplate db;
  private final JwtEncoder encoder;
  private final String appId, secret, issuer, audience;
  private final RestClient client;
  private long windowStart=System.currentTimeMillis();
  private int attempts=0;

  public WechatAuthController(JdbcTemplate db, JwtEncoder encoder,
      @Value("${platform.auth.wechat-app-id}") String appId,
      @Value("${platform.auth.wechat-secret}") String secret,
      @Value("${platform.auth.wechat-issuer}") String issuer,
      @Value("${platform.auth.audience}") String audience) {
    var http=java.net.http.HttpClient.newBuilder().connectTimeout(java.time.Duration.ofSeconds(5)).build();
    var factory=new org.springframework.http.client.JdkClientHttpRequestFactory(http);
    factory.setReadTimeout(java.time.Duration.ofSeconds(10));
    this.client=RestClient.builder().requestFactory(factory).build();
    this.db=db; this.encoder=encoder; this.appId=appId; this.secret=secret; this.issuer=issuer; this.audience=audience;
    if (appId.isBlank() || secret.isBlank()) throw new IllegalArgumentException("WeChat credentials required");
  }
  public record Login(@NotBlank @Size(max=256) String code) {}
  @com.fasterxml.jackson.annotation.JsonIgnoreProperties(ignoreUnknown=true)
  private record Session(String openid, @com.fasterxml.jackson.annotation.JsonProperty("errcode") Integer errorCode) {}
  private record Identity(long tenantId,long userId,String name) {}
  @PostMapping("/wechat")
  public ResponseEntity<?> login(@Valid @RequestBody Login input) {
    if (!allowAttempt()) return ResponseEntity.status(429).body(
        new Api.Response<>(false,"RATE_LIMITED","登录请求过于频繁，请稍后重试",null,Api.traceId()));
    String openId;
    try {
      Session session=client.get().uri(builder -> builder.scheme("https").host("api.weixin.qq.com")
          .path("/sns/jscode2session").queryParam("appid",appId).queryParam("secret",secret)
          .queryParam("js_code",input.code()).queryParam("grant_type","authorization_code").build())
          .retrieve().body(Session.class);
      if (session==null || session.openid()==null || session.errorCode()!=null) return denied();
      openId=session.openid();
    } catch (RuntimeException ignored) {
      // Do not log provider URLs, which contain the app secret.
      return denied();
    }
    var identities=db.query("SELECT tenant_id,user_id,display_name FROM wechat_identity WHERE app_id=? AND open_id=? AND enabled=true",
        (rs,n) -> new Identity(rs.getLong(1),rs.getLong(2),rs.getString(3)),appId,openId);
    if (identities.size()!=1) return denied();
    var identity=identities.getFirst();
    var now=Instant.now();
    var claims=JwtClaimsSet.builder().issuer(issuer).subject("wechat:"+identity.userId())
        .audience(List.of(audience)).issuedAt(now).expiresAt(now.plusSeconds(900))
        .claim("tenant_id",identity.tenantId()).claim("user_id",identity.userId())
        .claim("name",identity.name()).claim("scope","platform.read").build();
    var header=JwsHeader.with(org.springframework.security.oauth2.jose.jws.SignatureAlgorithm.RS256).keyId("wechat").build();
    String token=encoder.encode(JwtEncoderParameters.from(header,claims)).getTokenValue();
    return ResponseEntity.ok(Api.ok(Map.of("accessToken",token,"expiresIn",900)));
  }
  private synchronized boolean allowAttempt() {
    long now=System.currentTimeMillis();
    if (now-windowStart>=60_000) { windowStart=now; attempts=0; }
    return ++attempts<=120;
  }
  private ResponseEntity<?> denied() {
    return ResponseEntity.status(401).body(new Api.Response<>(false,"LOGIN_DENIED","登录失败或账号尚未开通",null,Api.traceId()));
  }
}
