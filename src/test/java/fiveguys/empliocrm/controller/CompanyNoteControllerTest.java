package fiveguys.empliocrm.controller;

import fiveguys.empliocrm.dto.NoteDto;
import fiveguys.empliocrm.dto.NoteRequest;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.service.CompanyNoteService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CompanyNoteControllerTest {

    CompanyNoteService companyNoteService = mock(CompanyNoteService.class);
    CompanyNoteController companyNoteController = new CompanyNoteController(companyNoteService);

    @Test
    void getNotesReturns200() {
        when(companyNoteService.getNotes("12345678"))
                .thenReturn(List.of(new NoteDto(1L, "Ringede op", LocalDateTime.now())));

        ResponseEntity<?> response = companyNoteController.getNotes("12345678");

        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    void getNotesReturns404WhenCompanyNotFound() {
        when(companyNoteService.getNotes("00000000"))
                .thenThrow(new CompanyNotFoundException("00000000"));

        ResponseEntity<?> response = companyNoteController.getNotes("00000000");

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }

    @Test
    void addNoteReturns201() {
        when(companyNoteService.addNote("12345678", "Ringede op"))
                .thenReturn(new NoteDto(1L, "Ringede op", LocalDateTime.now()));

        ResponseEntity<?> response = companyNoteController.addNote("12345678", new NoteRequest("Ringede op"));

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
    }

    @Test
    void addNoteReturns400WhenNoteIsEmpty() {
        when(companyNoteService.addNote("12345678", ""))
                .thenThrow(new IllegalArgumentException("Noten må ikke være tom"));

        ResponseEntity<?> response = companyNoteController.addNote("12345678", new NoteRequest(""));

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }
}
