package com.example.platform;
import com.example.platform.modules.organization.DirectoryController;
import com.example.platform.modules.organization.DirectoryService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.mockito.Mockito.*;
class DirectoryControllerTest {
  @Test void healthReturnsEnvelope() throws Exception {
    var mvc=MockMvcBuilders.standaloneSetup(new DirectoryController(mock(DirectoryService.class))).build();
    mvc.perform(get("/api/v1/health")).andExpect(status().isOk()).andExpect(jsonPath("$.success").value(true)).andExpect(jsonPath("$.data.status").value("UP"));
  }
  @Test void employeesUseService() throws Exception {
    var service=mock(DirectoryService.class);
    when(service.employees(1,20,"","")).thenReturn(new DirectoryService.Page(1,20,0,java.util.List.of()));
    var mvc=MockMvcBuilders.standaloneSetup(new DirectoryController(service)).build();
    mvc.perform(get("/api/v1/employees")).andExpect(status().isOk()).andExpect(jsonPath("$.data.total").value(0));
  }
}
