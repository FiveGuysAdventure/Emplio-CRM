package fiveguys.empliocrm.repository;

import fiveguys.empliocrm.model.Company;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DataJpaTest
class CompanyRepoTest {

    @Autowired
    private CompanyRepo companyRepo;

    private Company createCompany(String cvr, String name, int employees, String phone, Boolean advertisingProtected) {
        Company company = new Company(cvr, name, employees, phone, advertisingProtected);
        return company;
    }

    @Test
    void findByCvr_returnsMatchingCompany() {
        Company saved = companyRepo.saveAndFlush(
                createCompany("12345678", "Test Selskab", 28, "33230379", false)
        );

        Optional<Company> found = companyRepo.findByCvr("12345678");

        assertTrue(found.isPresent());
        assertEquals(saved.getId(), found.get().getId());
        assertEquals("Test Selskab", found.get().getCompanyName());
        assertEquals(28, found.get().getEmployeeCount());
        assertEquals(false, found.get().getAdvertisingProtected());
    }

    @Test
    void findByCvr_returnsEmpty_whenNotFound() {
        Optional<Company> found = companyRepo.findByCvr("99999999");

        assertTrue(found.isEmpty());
    }

    @Test
    void findAll_returnsPersistedCompanies_forLeadFiltering() {
        companyRepo.saveAllAndFlush(List.of(
                createCompany("12345678", "Kano ApS", 12, "33230379", false),
                createCompany("87654321", "Hemmelig A/S", 50, "44556677", true)
        ));

        List<Company> allCompanies = companyRepo.findAll();

        assertEquals(2, allCompanies.size());
        assertTrue(allCompanies.stream().anyMatch(c -> "12345678".equals(c.getCvr())));
        assertTrue(allCompanies.stream().anyMatch(c -> "87654321".equals(c.getCvr())));
    }
}