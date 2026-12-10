package fiveguys.empliocrm.service;

import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.exceptions.NoLeadsFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

public class CompanyServiceTest {

    CompanyRepo companyRepo = mock(CompanyRepo.class);
    CompanyService companyService = new CompanyService(companyRepo);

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

    @Test
    void showAllLeads_excludesAdvertisingProtectedAndMapsToDto() {
        Company allowed = new Company("12345678", "Kano ApS", 12, "33230379", false);
        Company reklamebeskyttet = new Company("87654321", "Hemmelig A/S", 50, "44556677", true);
        Company nullProtected = new Company("11223344", "Fjord & Co", 5, "55667788", null);

        when(companyRepo.findAll()).thenReturn(List.of(allowed, reklamebeskyttet, nullProtected));

        List<CompanyLeadDto> result = companyService.showAllLeads();

        assertEquals(2, result.size());
        assertEquals("12345678", result.get(0).cvr());
        assertEquals("Kano ApS", result.get(0).companyName());
        assertEquals(12, result.get(0).employeeCount());

        assertEquals("11223344", result.get(1).cvr());
        assertEquals("Fjord & Co", result.get(1).companyName());
        assertEquals(5, result.get(1).employeeCount());
    }

    @Test
    void showAllLeads_throwsWhenNoLeadsAvailable() {
        Company reklamebeskyttet = new Company("87654321", "Hemmelig A/S", 50, "44556677", true);
        when(companyRepo.findAll()).thenReturn(List.of(reklamebeskyttet));

        NoLeadsFoundException exception = assertThrows(
                NoLeadsFoundException.class,
                () -> companyService.showAllLeads()
        );

        assertEquals("Ingen virksomheder fundet", exception.getMessage());
    }
}