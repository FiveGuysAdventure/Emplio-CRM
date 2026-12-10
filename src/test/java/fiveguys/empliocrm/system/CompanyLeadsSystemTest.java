package fiveguys.empliocrm.system;

import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
@Transactional
class CompanyLeadsSystemTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private CompanyRepo companyRepo;

    @BeforeEach
    void setUp() {
        companyRepo.deleteAll();
    }

    @Test
    void getLeads_returnsNonProtectedCompaniesAsJson_fromFullStack() throws Exception {
        companyRepo.saveAll(List.of(
                new Company("12345678", "Kano ApS", 12, "33230379", false),
                new Company("87654321", "Hemmelig A/S", 50, "44556677", true),
                new Company("11223344", "Fjord & Co", 5, "55667788", null)
        ));

        mockMvc.perform(get("/companies/leads")
                        .accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].cvr", is("12345678")))
                .andExpect(jsonPath("$[0].companyName", is("Kano ApS")))
                .andExpect(jsonPath("$[0].employeeCount", is(12)))
                .andExpect(jsonPath("$[1].cvr", is("11223344")))
                .andExpect(jsonPath("$[1].companyName", is("Fjord & Co")))
                .andExpect(jsonPath("$[1].employeeCount", is(5)));
    }
}