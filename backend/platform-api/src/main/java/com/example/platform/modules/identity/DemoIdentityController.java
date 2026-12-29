package com.example.platform.modules.identity;
import com.example.platform.common.Api;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController
@RequestMapping("/api/v1")
public class DemoIdentityController {
  @GetMapping("/me") public Object me() {
    return Api.ok(Map.of("id",1,"name","演示用户","organizationId",1));
  }
}
