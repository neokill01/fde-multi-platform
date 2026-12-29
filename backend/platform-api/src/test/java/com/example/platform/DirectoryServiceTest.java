package com.example.platform;
import com.example.platform.modules.organization.DirectoryService;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
class DirectoryServiceTest {
  @Test void rejectsInvalidPaginationBeforeQuery() {
    var db=mock(JdbcTemplate.class);
    var service=new DirectoryService(db);
    assertThrows(IllegalArgumentException.class,()->service.employees(0,20,"",""));
    assertThrows(IllegalArgumentException.class,()->service.employees(1,101,"",""));
    verifyNoInteractions(db);
  }
}
