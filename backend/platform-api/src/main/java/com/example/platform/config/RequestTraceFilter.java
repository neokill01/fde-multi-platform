package com.example.platform.config;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.*;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
@Component
public class RequestTraceFilter extends OncePerRequestFilter {
  private static final Logger LOG=LoggerFactory.getLogger(RequestTraceFilter.class);
  @Override protected void doFilterInternal(HttpServletRequest request,HttpServletResponse response,FilterChain chain) throws ServletException,IOException {
    String id=UUID.randomUUID().toString();
    long start=System.nanoTime();
    MDC.put("traceId",id);
    response.setHeader("X-Trace-Id",id);
    try { chain.doFilter(request,response); }
    finally {
      LOG.info("{} {} status={} durationMs={} traceId={}",request.getMethod(),request.getRequestURI(),response.getStatus(),(System.nanoTime()-start)/1_000_000,id);
      MDC.remove("traceId");
    }
  }
}
