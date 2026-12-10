package fiveguys.empliocrm.acceptance;

import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.exceptions.NoLeadsFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import fiveguys.empliocrm.service.CompanyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class LeadsAcceptanceTest {

    @Autowired
    private CompanyService companyService;

    @Autowired
    private CompanyRepo companyRepo;

    @BeforeEach
    void clearDatabase() {
        companyRepo.deleteAll();
    }

    @Test
    @DisplayName("UAT-1: Sælger får kun vist virksomheder uden reklamebeskyttelse på lead-listen")
    void salespersonOnlySeesContactableCompaniesInLeadsList() {
        // Given: Der findes både reklamebeskyttede og ikke-reklamebeskyttede virksomheder
        companyRepo.saveAll(List.of(
                new Company("10101010", "Nordic Web ApS", 18, "70112233", false),
                new Company("20202020", "Privat Holding A/S", 120, "70445566", true),
                new Company("30303030", "Øresund Teknik ApS", 9, "70778899", false)
        ));

        // When: Brugeren åbner oversigten over alle leads
        List<CompanyLeadDto> leads = companyService.showAllLeads();

        // Then: Kun de virksomheder, der må kontaktes, vises med de nødvendige lead-oplysninger
        assertEquals(2, leads.size());
        assertTrue(leads.stream().anyMatch(l -> l.cvr().equals("10101010") && l.companyName().equals("Nordic Web ApS")));
        assertTrue(leads.stream().anyMatch(l -> l.cvr().equals("30303030") && l.companyName().equals("Øresund Teknik ApS")));
        assertFalse(leads.stream().anyMatch(l -> l.cvr().equals("20202020")));
    }

    @Test
    @DisplayName("UAT-2: Systemet giver tydelig besked, hvis alle virksomheder er reklamebeskyttede")
    void systemNotifiesWhenNoContactableLeadsExist() {
        // Given: Alle registrerede virksomheder er reklamebeskyttede
        companyRepo.save(new Company("40404040", "Skjult Virksomhed ApS", 30, "70990011", true));

        // When / Then: Forsøg på at hente leads udløser en tydelig forretningsfejl
        NoLeadsFoundException exception = assertThrows(
                NoLeadsFoundException.class,
                () -> companyService.showAllLeads()
        );
        assertEquals("Ingen virksomheder fundet", exception.getMessage());
    }
}