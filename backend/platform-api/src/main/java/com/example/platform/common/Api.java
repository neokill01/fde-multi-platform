package com.example.platform.common;
import java.util.UUID;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
public class Api {
  public record Response<T>(boolean success,String code,String message,T data,String traceId) {}
  public static String traceId() { String id=org.slf4j.MDC.get("traceId"); return id==null ? UUID.randomUUID().toString() : id; }
  public static <T> Response<T> ok(T data) { return new Response<>(true,"OK","成功",data,traceId()); }
  public static class Missing extends RuntimeException {}
  @RestControllerAdvice public static class Errors {
    @ExceptionHandler(Missing.class) public ResponseEntity<?> missing() { return error(404,"NOT_FOUND","资源不存在"); }
    @ExceptionHandler({MethodArgumentNotValidException.class,IllegalArgumentException.class,org.springframework.web.method.annotation.MethodArgumentTypeMismatchException.class}) public ResponseEntity<?> invalid() { return error(400,"INVALID_ARGUMENT","请求参数无效"); }
    @ExceptionHandler(Exception.class) public ResponseEntity<?> failure(Exception ex) {
      org.slf4j.LoggerFactory.getLogger(Errors.class).error("Request failed",ex);
      return error(500,"INTERNAL_ERROR","服务暂时不可用");
    }
    private ResponseEntity<?> error(int status,String code,String message) { return ResponseEntity.status(status).body(new Response<>(false,code,message,null,traceId())); }
  }
}
