package fiveguys.empliocrm.service;

import fiveguys.empliocrm.dto.NoteDto;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.model.CompanyNote;
import fiveguys.empliocrm.model.CompanyStatus;
import fiveguys.empliocrm.repository.CompanyNoteRepo;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CompanyNoteServiceTest {

    CompanyNoteRepo companyNoteRepo = mock(CompanyNoteRepo.class);
    CompanyRepo companyRepo = mock(CompanyRepo.class);
    CompanyNoteService companyNoteService = new CompanyNoteService(companyNoteRepo, companyRepo);

    Company company = new Company("12345678", "Test ApS", 10, "11111111", false);

    @Test
    void getNotesReturnsNotesForCompany() {
        when(companyRepo.findByCvr("12345678")).thenReturn(Optional.of(company));
        when(companyNoteRepo.findByCompanyCvrOrderByCreatedDateDesc("12345678"))
                .thenReturn(List.of(new CompanyNote(company, "Ringede op", LocalDateTime.now())));

        List<NoteDto> notes = companyNoteService.getNotes("12345678");

        assertEquals(1, notes.size());
        assertEquals("Ringede op", notes.get(0).note());
    }

    @Test
    void getNotesThrowsWhenCompanyNotFound() {
        when(companyRepo.findByCvr("00000000")).thenReturn(Optional.empty());

        assertThrows(CompanyNotFoundException.class,
                () -> companyNoteService.getNotes("00000000"));
    }

    @Test
    void addNoteSavesAndReturnsNote() {
        company.setStatus(CompanyStatus.ONGOING_LEAD);
        when(companyRepo.findByCvr("12345678")).thenReturn(Optional.of(company));
        when(companyNoteRepo.save(any(CompanyNote.class)))
                .thenReturn(new CompanyNote(company, "Ringede op", LocalDateTime.now()));

        NoteDto result = companyNoteService.addNote("12345678", "Ringede op");

        assertEquals("Ringede op", result.note());
    }

    @Test
    void addNoteThrowsWhenTextIsEmpty() {
        assertThrows(IllegalArgumentException.class,
                () -> companyNoteService.addNote("12345678", "   "));
    }

    @Test
    void addNoteThrowsWhenCompanyNotFound() {
        when(companyRepo.findByCvr("00000000")).thenReturn(Optional.empty());

        assertThrows(CompanyNotFoundException.class,
                () -> companyNoteService.addNote("00000000", "Ringede op"));
    }

    @Test
    void addNoteThrowsWhenCompanyIsNotActiveLead() {
        when(companyRepo.findByCvr("12345678")).thenReturn(Optional.of(company));

        assertThrows(IllegalStateException.class,
                () -> companyNoteService.addNote("12345678", "Ringede op"));
    }
}
