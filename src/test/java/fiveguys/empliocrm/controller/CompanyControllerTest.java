package fiveguys.empliocrm.controller;

import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.service.CompanyService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

public class CompanyControllerTest {

    CompanyService companyService = mock(CompanyService.class);
    CompanyController companyController = new CompanyController(companyService);

    @Test
    void returns200WhenCompanyFound() {
        Company company = new Company("12345678", "Test Selskab", 28, "33230379", false);
        when(companyService.getCompanyByCvr("12345678")).thenReturn(company);

        ResponseEntity<?> response = companyController.getCompany("12345678");

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(company, response.getBody());
    }

    @Test
    void returns404WhenCompanyNotFound() {
        when(companyService.getCompanyByCvr("00000000"))
                .thenThrow(new CompanyNotFoundException("00000000"));

        ResponseEntity<?> response = companyController.getCompany("00000000");

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }


}
