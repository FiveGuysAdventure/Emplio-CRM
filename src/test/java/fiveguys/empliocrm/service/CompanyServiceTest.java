package fiveguys.empliocrm.service;

import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import fiveguys.empliocrm.repository.LeadListRepo;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

public class CompanyServiceTest {

    CompanyRepo companyRepo = mock(CompanyRepo.class);
    CompanyService companyService = new CompanyService(mock(LeadListRepo.class), companyRepo);

    @Test
    void findsCompany() {
        Company company = new Company("12345678", "Test Selskab", 28, "33230379", false);
        when(companyRepo.findByCvr("12345678")).thenReturn(Optional.of(company));

        Company result = companyService.getCompanyByCvr("12345678");

        assertEquals("12345678", result.getCvr());
    }

    @Test
    void throwsWhenCompanyNotFound() {
        when(companyRepo.findByCvr("99999999")).thenReturn(Optional.empty());

        assertThrows(CompanyNotFoundException.class,
                () -> companyService.getCompanyByCvr("99999999"));
    }


 }
