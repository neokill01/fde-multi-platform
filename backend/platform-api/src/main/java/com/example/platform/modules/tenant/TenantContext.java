package com.example.platform.modules.tenant;
/** Local demo identity. Production must resolve the tenant from a trusted session. */
public final class TenantContext {
  private TenantContext() {}
  public static long currentTenantId() { return 1L; }
}
