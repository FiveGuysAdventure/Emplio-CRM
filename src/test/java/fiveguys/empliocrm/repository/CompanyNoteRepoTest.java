package fiveguys.empliocrm.repository;


import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.model.CompanyNote;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
class CompanyNoteRepoTest {

    @Autowired
    private CompanyRepo companyRepo;

    @Autowired
    private CompanyNoteRepo companyNoteRepo;

    @Test
    void findsNotesForCompany_newestFirst() {
        Company company = companyRepo.save(new Company("12345678", "Test ApS", 10, "11111111", false));
        companyNoteRepo.save(new CompanyNote(company, "Første note", LocalDateTime.of(2026, 12, 1, 10, 0)));
        companyNoteRepo.save(new CompanyNote(company, "Anden note", LocalDateTime.of(2026, 12, 2, 10, 0)));

        List<CompanyNote> notes = companyNoteRepo.findByCompanyCvrOrderByCreatedDateDesc("12345678");

        assertEquals(2, notes.size());
        assertEquals("Anden note", notes.getFirst().getNote());
    }

    @Test
    void onlyReturnsNotesForThatCompany() {
        Company company = companyRepo.save(new Company("12345678", "Test ApS", 10, "11111111", false));
        Company otherCompany = companyRepo.save(new Company("87654321", "Andet ApS", 20, "22222222", false));
        companyNoteRepo.save(new CompanyNote(company, "Note til Test ApS", LocalDateTime.now()));
        companyNoteRepo.save(new CompanyNote(otherCompany, "Note til Andet ApS", LocalDateTime.now()));

        List<CompanyNote> notes = companyNoteRepo.findByCompanyCvrOrderByCreatedDateDesc("12345678");

        assertEquals(1, notes.size());
        assertEquals("Note til Test ApS", notes.get(0).getNote());
    }
}
